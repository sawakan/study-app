import { useEffect, useRef, useState } from 'react'
import type { Database, QueryExecResult } from 'sql.js'
import { SQL_TASKS, TABLE_INFO } from '../content/pdd/sql'
import { Md } from '../lib/md'
import { freshDb, run, sameResult } from '../lib/sql'
import { useLogs } from '../lib/stats'
import { record } from '../srs'
import type { SqlTask } from '../types'

function ResultTable({ r }: { r: QueryExecResult }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {r.columns.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {r.values.slice(0, 100).map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j} className={v === null ? 'null' : ''}>
                  {v === null ? 'NULL' : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="muted small-text">{r.values.length} 行</div>
    </div>
  )
}

export function SqlPage() {
  const logs = useLogs('pdd')
  const [task, setTask] = useState<SqlTask | null>(null)
  const solved = new Set(logs.filter((l) => l.kind === 'sql' && l.correct).map((l) => l.itemId))

  if (task) return <SqlEditor key={task.id} task={task} onExit={() => setTask(null)} onNext={() => {
    const i = SQL_TASKS.findIndex((t) => t.id === task.id)
    setTask(SQL_TASKS[i + 1] ?? null)
  }} />

  return (
    <div className="stack">
      <h2>SQLの練習場</h2>
      <p className="muted">ブラウザの中で本物のデータベース（SQLite）が動いています。結果が模範解答と同じなら正解です。</p>
      <button className="card list-item" onClick={() => setTask({ id: 'free', title: '自由に試す', prompt: '好きな SQL を実行してみましょう。データを変更しても、開き直せば元に戻ります。', answerSql: '', hint: '', explanation: '' })}>
        <b>🧪 自由に試す</b>
        <span className="muted small-text">判定なし</span>
      </button>
      {SQL_TASKS.map((t, i) => (
        <button key={t.id} className="card list-item" onClick={() => setTask(t)}>
          <div>
            <b>
              {i + 1}. {t.title}
            </b>
          </div>
          <span className="small-text">{solved.has(t.id) ? '✅ 正解済み' : ''}</span>
        </button>
      ))}
    </div>
  )
}

function SqlEditor({ task, onExit, onNext }: { task: SqlTask; onExit: () => void; onNext: () => void }) {
  const dbRef = useRef<Database | null>(null)
  const [ready, setReady] = useState(false)
  const [sql, setSql] = useState('SELECT * FROM 社員;')
  const [out, setOut] = useState<{ results: QueryExecResult[]; error?: string } | null>(null)
  const [verdict, setVerdict] = useState<'ok' | 'ng' | null>(null)
  const [showAns, setShowAns] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const isFree = task.id === 'free'

  useEffect(() => {
    freshDb().then((d) => {
      dbRef.current = d
      setReady(true)
    })
    return () => dbRef.current?.close()
  }, [])

  function insert(text: string) {
    const el = textRef.current
    if (!el) return setSql((s) => s + text)
    const { selectionStart: a, selectionEnd: b } = el
    const next = sql.slice(0, a) + text + sql.slice(b)
    setSql(next)
    requestAnimationFrame(() => {
      el.focus()
      el.selectionStart = el.selectionEnd = a + text.length
    })
  }

  async function exec() {
    if (!dbRef.current) return
    const r = run(dbRef.current, sql)
    setOut(r)
    if (isFree || r.error) {
      if (r.error && !isFree) setVerdict('ng')
      return
    }
    // 判定は毎回まっさらなデータベースで行う
    const judgeDb = await freshDb()
    const mine = run(judgeDb, sql)
    const judge2 = await freshDb()
    const expected = run(judge2, task.answerSql)
    judgeDb.close()
    judge2.close()
    const ok = !mine.error && sameResult(mine.results.at(-1), expected.results.at(-1), !!task.ordered)
    setVerdict(ok ? 'ok' : 'ng')
    record(task.id, 'pdd', 'sql', 'SQL', ok)
  }

  const KEYWORDS = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT JOIN', 'ON', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC', 'COUNT(*)', 'SUM(', 'AVG(', 'AS', 'IS NULL', 'NOT EXISTS (', ')', ',', '*', '=', ';']

  return (
    <div className="stack">
      <button className="btn ghost small" onClick={onExit}>
        ← 問題の一覧
      </button>
      <div className="card">
        <h3>{task.title}</h3>
        <Md text={task.prompt} />
        {!isFree && (
          <div className="row wrap gap">
            <button className="btn tiny ghost" onClick={() => setShowHint((v) => !v)}>
              💡 ヒント
            </button>
            <button className="btn tiny ghost" onClick={() => setShowAns((v) => !v)}>
              📘 模範解答
            </button>
          </div>
        )}
        {showHint && <p className="hint">{task.hint}</p>}
        {showAns && (
          <div className="hint">
            <pre>{task.answerSql}</pre>
            <p>{task.explanation}</p>
          </div>
        )}
      </div>

      <details className="card schema">
        <summary>表と列（タップで入力できます）</summary>
        {TABLE_INFO.map((t) => (
          <div key={t.name} className="schema-table">
            <button className="chip strong" onClick={() => insert(t.name + ' ')}>
              {t.name}
            </button>
            {t.cols.map((c) => (
              <button key={c} className="chip" onClick={() => insert(c)}>
                {c}
              </button>
            ))}
          </div>
        ))}
      </details>

      <div className="card stack">
        <textarea ref={textRef} className="sql-input" value={sql} onChange={(e) => setSql(e.target.value)} spellCheck={false} rows={6} />
        <div className="row wrap kw">
          {KEYWORDS.map((k) => (
            <button key={k} className="chip" onClick={() => insert(k === ')' || k === ',' || k === ';' ? k : ` ${k} `)}>
              {k}
            </button>
          ))}
        </div>
        <div className="row gap">
          <button className="btn primary" disabled={!ready} onClick={exec}>
            ▶ 実行{!isFree && 'して判定'}
          </button>
          <button className="btn ghost" onClick={() => setSql('')}>
            消す
          </button>
        </div>
      </div>

      {verdict && (
        <div className={`feedback ${verdict}`}>
          {verdict === 'ok' ? (
            <>
              <strong>⭕ 正解！</strong>
              <p>{task.explanation}</p>
              <button className="btn primary" onClick={onNext}>
                次の問題へ
              </button>
            </>
          ) : (
            <strong>❌ 模範解答と結果が違います。列の数・行・{task.ordered ? '並び順・' : ''}条件を見直しましょう。</strong>
          )}
        </div>
      )}

      {out && (
        <div className="card">
          {out.error && <p className="error">エラー：{out.error}</p>}
          {out.results.map((r, i) => (
            <ResultTable key={i} r={r} />
          ))}
          {!out.error && out.results.length === 0 && <p className="muted">結果の行はありません（または更新系の文を実行しました）。</p>}
        </div>
      )}
    </div>
  )
}

import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState } from 'react'
import { A1_CATEGORY, DM_CATEGORIES, PASSAGES, useContent } from '../content'
import { addMock, loadMocks } from '../db'
import { choiceLabels } from '../lib/labels'
import { Md } from '../lib/md'
import { shuffle } from '../lib/stats'
import { record } from '../srs'
import type { Mcq, Passage } from '../types'

interface Config {
  id: string
  title: string
  desc: string
  minutes: number
  /** 分野ごとの4択の数 */
  a: Record<string, number>
  aLabel: string
  target?: 'DA' | 'DM'
  b: number
}

// 科目A の分野ごとの配分は公表されていないので、出題範囲の広さから決めた目安
const CONFIGS: Config[] = [
  {
    id: 'mini',
    title: 'ミニ模試（DA）',
    desc: '科目A-2 8問＋科目B 3問。時間のない日に',
    minutes: 30,
    a: { データマネジメント: 2, データ基盤: 1, データベース技術: 1, 生成AI: 1, 'AI・機械学習': 1, '統計・分析': 1, アルゴリズム: 1 },
    aLabel: '科目A-2',
    target: 'DA',
    b: 3,
  },
  {
    id: 'da',
    title: 'DA 科目A-2・B',
    desc: '科目A-2 23問＋科目B 12問（本番と同じ）',
    minutes: 120,
    a: { データマネジメント: 6, データ基盤: 3, データベース技術: 2, '正規化・ER': 1, SQL: 1, 'AI・機械学習': 2, 生成AI: 2, '統計・分析': 2, クラウド: 2, アルゴリズム: 1, 'セキュリティ・法規': 1 },
    aLabel: '科目A-2',
    target: 'DA',
    b: 12,
  },
  {
    id: 'a1',
    title: 'DA 科目A-1（半分の長さ）',
    desc: '共通知識 30問。本番は60問・90分',
    minutes: 45,
    a: { [A1_CATEGORY]: 30 },
    aLabel: '科目A-1',
    b: 0,
  },
  {
    id: 'dm',
    title: 'DM 科目A・B',
    desc: '科目A 40問＋科目B 10問（本番と同じ）',
    minutes: 100,
    a: { データマネジメント: 15, '統計・分析': 9, 生成AI: 5, '正規化・ER': 3, データ基盤: 2, 'セキュリティ・法規': 6 },
    aLabel: '科目A',
    target: 'DM',
    b: 10,
  },
]

interface Item {
  q: Mcq
  passage?: Passage
  order: number[]
}

/** 途中で画面を閉じても続けられるように、端末に残しておく内容 */
interface Saved {
  mode: string
  items: { id: string; order: number[] }[]
  answers: (number | null)[]
  flags: boolean[]
  idx: number
  start: number
}

const KEY = 'sukima-mock'
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function load(): Saved | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
  } catch {
    return null
  }
}

export function Mock() {
  const { mcqs, a1 } = useContent('pdd')
  const history = useLiveQuery(() => loadMocks(), [], [])
  const [run, setRun] = useState<Saved | null>(load)
  const [result, setResult] = useState<{ cfg: Config; items: Item[]; answers: (number | null)[]; sec: number } | null>(null)

  const byId = useMemo(() => {
    const m = new Map<string, { q: Mcq; passage?: Passage }>()
    for (const q of [...mcqs, ...a1]) m.set(q.id, { q })
    for (const p of PASSAGES.pdd) for (const q of p.questions) m.set(q.id, { q, passage: p })
    return m
  }, [mcqs, a1])

  function begin(cfg: Config) {
    const pool = [...mcqs, ...a1]
    const picked = shuffle(Object.entries(cfg.a).flatMap(([cat, n]) => shuffle(pool.filter((q) => q.category === cat)).slice(0, n)))
    const cases = shuffle(PASSAGES.pdd.filter((p) => cfg.target && p.target === cfg.target)).slice(0, cfg.b)
    // 本番と同じように、大項目の順に並べる
    cases.sort((x, y) => (x.field ?? '').localeCompare(y.field ?? ''))
    const items = [...picked, ...cases.map((p) => p.questions[0])].map((q) => {
      const base = q.choices.map((_, i) => i)
      return { id: q.id, order: q.fixed ? base : shuffle(base) }
    })
    save({ mode: cfg.id, items, answers: items.map(() => null), flags: items.map(() => false), idx: 0, start: Date.now() })
    setResult(null)
  }

  function save(s: Saved | null) {
    setRun(s)
    if (s) localStorage.setItem(KEY, JSON.stringify(s))
    else localStorage.removeItem(KEY)
  }

  const cfg = run && CONFIGS.find((c) => c.id === run.mode)
  // 読み込み中や、問題を差し替えたあとなど、復元できない問題がないかを確かめる
  const ready = run?.items.every((i) => byId.has(i.id))

  if (run && cfg && ready) {
    const items = run.items.map((i) => ({ ...byId.get(i.id)!, order: i.order }))
    return (
      <MockRun
        cfg={cfg}
        items={items}
        run={run}
        onChange={save}
        onQuit={() => save(null)}
        onSubmit={async (sec) => {
          const answers = run.answers
          save(null)
          setResult({ cfg, items, answers, sec })
          let correct = 0
          for (const [n, it] of items.entries()) {
            const a = answers[n]
            if (a === null) continue
            const ok = it.order[a] === it.q.answer
            if (ok) correct++
            await record(it.q.id, 'pdd', it.passage ? 'passage' : 'mcq', it.q.category, ok)
          }
          await addMock({ mode: cfg.id, title: cfg.title, at: Date.now(), correct, total: items.length, sec })
        }}
      />
    )
  }
  if (result) return <MockReview {...result} onExit={() => setResult(null)} />

  return (
    <div className="stack">
      <h2>模擬試験</h2>
      <p className="muted">時間を計って通しで解き、最後にまとめて答え合わせをします。途中で画面を閉じても続きから再開できますが、時計は進みます。</p>
      {CONFIGS.map((c) => (
        <button key={c.id} className="card list-item" onClick={() => begin(c)}>
          <div>
            <b>{c.title}</b>
            <div className="muted small-text">{c.desc}</div>
          </div>
          <b className="nowrap">{c.minutes}分</b>
        </button>
      ))}
      <p className="muted small-text">
        科目A の分野ごとの配分は公表されていないため、出題範囲から決めた目安です。DM の科目A は DA と共通の問題から出すので（{DM_CATEGORIES.length}分野）、本番より難しい問題も混ざります。
      </p>
      {history.length > 0 && (
        <section className="card">
          <h3>これまでの結果</h3>
          {[...history].reverse().slice(0, 10).map((h) => (
            <div key={h.at} className="row between list-row small-text">
              <span>
                {new Date(h.at).toLocaleDateString('ja-JP')}　{h.title}
              </span>
              <b>
                {h.correct}/{h.total}（{Math.round((h.correct / h.total) * 100)}%）
              </b>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

function MockRun({
  cfg,
  items,
  run,
  onChange,
  onSubmit,
  onQuit,
}: {
  cfg: Config
  items: Item[]
  run: Saved
  onChange: (s: Saved) => void
  onSubmit: (sec: number) => void
  onQuit: () => void
}) {
  const [now, setNow] = useState(() => Date.now())
  const [confirming, setConfirming] = useState<'submit' | 'quit' | null>(null)
  const sent = useRef(false)
  const limit = cfg.minutes * 60
  const elapsed = Math.floor((now - run.start) / 1000)
  const left = Math.max(0, limit - elapsed)

  function submit() {
    if (sent.current) return
    sent.current = true
    onSubmit(Math.min(limit, Math.floor((Date.now() - run.start) / 1000)))
  }

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // 時間切れになったら自動で終える
  useEffect(() => {
    if (left === 0) submit()
  })

  const it = items[run.idx]
  const labels = choiceLabels(it.q)
  const blank = run.answers.filter((a) => a === null).length
  const go = (idx: number) => {
    onChange({ ...run, idx })
    window.scrollTo(0, 0)
  }

  const question = (
    <div className="card">
      <div className="row between muted small-text">
        <span className="tag">{it.passage ? '科目B' : cfg.aLabel}</span>
        <span>
          {run.idx + 1} / {items.length}
        </span>
      </div>
      <div className="question">
        <Md text={it.q.question} />
      </div>
      <div className="choices">
        {it.order.map((orig, i) => (
          <button
            key={i}
            className={`choice ${run.answers[run.idx] === i ? 'picked' : ''}`}
            aria-pressed={run.answers[run.idx] === i}
            onClick={() => onChange({ ...run, answers: run.answers.map((a, n) => (n === run.idx ? (a === i ? null : i) : a)) })}
          >
            <span className="choice-label">{labels[i]}</span>
            <span>{it.q.choices[orig]}</span>
          </button>
        ))}
      </div>
      <div className="row between mock-nav">
        <button className="btn small" disabled={run.idx === 0} onClick={() => go(run.idx - 1)}>
          ← 前へ
        </button>
        <label className="check">
          <input
            type="checkbox"
            checked={run.flags[run.idx]}
            onChange={(e) => onChange({ ...run, flags: run.flags.map((f, n) => (n === run.idx ? e.target.checked : f)) })}
          />
          後で見直す
        </label>
        <button className="btn small primary" disabled={run.idx === items.length - 1} onClick={() => go(run.idx + 1)}>
          次へ →
        </button>
      </div>
    </div>
  )

  return (
    <div className="stack">
      <div className="row between sticky-bar">
        <button className="btn ghost small" onClick={() => setConfirming('quit')}>
          やめる
        </button>
        <span className={`timer ${left < 300 ? 'over' : ''}`}>⏱ 残り {fmt(left)}</span>
        <button className="btn small primary" onClick={() => setConfirming('submit')}>
          終了する
        </button>
      </div>
      {confirming && (
        <div className="card stack">
          <b>
            {confirming === 'submit'
              ? blank > 0
                ? `まだ答えていない問題が ${blank} 問あります。終了して答え合わせをしますか？`
                : '終了して答え合わせをしますか？'
              : 'この模擬試験をやめますか？解答は残りません。'}
          </b>
          <div className="row gap">
            <button className={`btn small ${confirming === 'submit' ? 'primary' : 'danger'}`} onClick={confirming === 'submit' ? submit : onQuit}>
              {confirming === 'submit' ? '答え合わせをする' : 'やめる'}
            </button>
            <button className="btn small ghost" onClick={() => setConfirming(null)}>
              続ける
            </button>
          </div>
        </div>
      )}
      {it.passage ? (
        <div className="passage-layout">
          <article className="card passage-body">
            <h3>{it.passage.title}</h3>
            <Md text={it.passage.body} />
          </article>
          {question}
        </div>
      ) : (
        question
      )}
      <section className="card">
        <h3>問題の一覧</h3>
        <div className="mock-grid">
          {items.map((x, n) => (
            <button
              key={x.q.id}
              className={`${run.answers[n] !== null ? 'done' : ''} ${run.flags[n] ? 'flag' : ''} ${n === run.idx ? 'now' : ''}`}
              aria-label={`${n + 1}問目${run.answers[n] !== null ? '（解答済み）' : '（未解答）'}${run.flags[n] ? '（見直す）' : ''}`}
              onClick={() => go(n)}
            >
              {n + 1}
            </button>
          ))}
        </div>
        <p className="muted small-text">色つき：解答済み　オレンジの枠：後で見直す</p>
      </section>
    </div>
  )
}

function MockReview({ cfg, items, answers, sec, onExit }: { cfg: Config; items: Item[]; answers: (number | null)[]; sec: number; onExit: () => void }) {
  const [onlyWrong, setOnlyWrong] = useState(true)
  const rows = items.map((it, n) => ({ it, n, a: answers[n], ok: answers[n] !== null && it.order[answers[n]] === it.q.answer }))
  const count = (rs: typeof rows) => `${rs.filter((r) => r.ok).length} / ${rs.length}`
  const correct = rows.filter((r) => r.ok).length
  const pct = Math.round((correct / rows.length) * 100)
  const parts = [
    { label: cfg.aLabel, rs: rows.filter((r) => !r.it.passage) },
    { label: '科目B', rs: rows.filter((r) => r.it.passage) },
  ].filter((p) => p.rs.length > 0)
  const cats = [...new Set(rows.map((r) => r.it.passage?.field ?? r.it.q.category))].map((c) => ({
    c,
    rs: rows.filter((r) => (r.it.passage?.field ?? r.it.q.category) === c),
  }))

  return (
    <div className="stack">
      <h2>{cfg.title}の結果</h2>
      <section className="card center stack">
        <p className="big">
          {correct} / {rows.length} 問正解（{pct}%）
        </p>
        <p className="muted">
          {parts.map((p) => `${p.label} ${count(p.rs)}`).join('　')}　かかった時間 {fmt(sec)}
        </p>
        <p className="muted small-text">DA・DM の基準点はまだ発表されていません。基本情報などの基準点は 1,000 点中 600 点なので、まず60%、余裕をみて75%を目標にしましょう。</p>
      </section>
      <section className="card">
        <h3>分野ごと</h3>
        {cats.map(({ c, rs }) => (
          <div key={c} className="row between list-row small-text">
            <span>{c}</span>
            <b>{count(rs)}</b>
          </div>
        ))}
      </section>
      <label className="check">
        <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} />
        間違えた問題・答えていない問題だけを表示
      </label>
      {rows
        .filter((r) => !onlyWrong || !r.ok)
        .map(({ it, n, a, ok }) => {
          const labels = choiceLabels(it.q)
          const right = it.order.indexOf(it.q.answer)
          return (
            <details key={it.q.id} className="card">
              <summary>
                {ok ? '⭕' : '❌'} {n + 1}. {it.passage?.title ?? it.q.question.split('\n')[0]}
              </summary>
              {it.passage && <Md text={it.passage.body} />}
              <Md text={it.q.question} className="question" />
              <div className="choices">
                {it.order.map((orig, i) => (
                  <div key={i} className={`choice ${i === right ? 'correct' : i === a ? 'wrong' : ''}`}>
                    <span className="choice-label">{labels[i]}</span>
                    <span>{it.q.choices[orig]}</span>
                  </div>
                ))}
              </div>
              <div className={`feedback ${ok ? 'ok' : 'ng'}`}>
                <strong>
                  正解は {labels[right]}
                  {a === null ? '（答えていません）' : ok ? '' : `、あなたの解答は ${labels[a]}`}
                </strong>
                <Md text={it.q.explanation} />
              </div>
            </details>
          )
        })}
      <button className="btn primary" onClick={onExit}>
        模擬試験の一覧へ
      </button>
    </div>
  )
}

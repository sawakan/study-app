import { useState } from 'react'
import { GENERATORS, type CalcProblem } from '../lib/calc'
import { Md } from '../lib/md'
import { useLogs } from '../lib/stats'
import { record } from '../srs'

export function Calc() {
  const logs = useLogs('pdd')
  const [genId, setGenId] = useState<string>('')
  const [p, setP] = useState<CalcProblem | null>(null)
  const [input, setInput] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [score, setScore] = useState({ ok: 0, n: 0 })

  function next(id = genId) {
    const gens = id ? GENERATORS.filter((g) => g.id === id) : GENERATORS
    const g = gens[Math.floor(Math.random() * gens.length)]
    setP(g.make())
    setInput('')
    setResult(null)
  }

  function check() {
    if (!p) return
    const v = Number(input.replace(/[,，\s]/g, '').replace('．', '.'))
    if (input.trim() === '' || Number.isNaN(v)) return
    const ok = Math.abs(v - p.answer) <= p.tolerance
    setResult(ok)
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
    record(`calc-${p.genId}`, 'pdd', 'calc', `計算・${p.category}`, ok)
  }

  const calcLogs = logs.filter((l) => l.kind === 'calc')

  if (!p) {
    return (
      <div className="stack">
        <h2>計算ドリル</h2>
        <p className="muted">数値が毎回変わるので、何度でも新しい問題で練習できます。</p>
        <button className="btn primary block" onClick={() => next('')}>
          🎲 ランダムに出題
        </button>
        <div className="menu-grid">
          {GENERATORS.map((g) => {
            const ls = calcLogs.filter((l) => l.itemId === `calc-${g.id}`)
            return (
              <button
                key={g.id}
                className="menu-item"
                onClick={() => {
                  setGenId(g.id)
                  next(g.id)
                }}
              >
                <span className="menu-title">{g.title}</span>
                <span className="menu-desc">
                  {g.category}
                  {ls.length > 0 && `・${ls.filter((l) => l.correct).length}/${ls.length}正解`}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="stack">
      <div className="row between">
        <button className="btn ghost small" onClick={() => { setP(null); setGenId('') }}>
          ← 種類を選ぶ
        </button>
        <span className="muted">
          今回 {score.ok}/{score.n}
        </span>
      </div>
      <div className="card stack">
        <span className="tag">{p.category}</span>
        <Md text={p.question} />
        <div className="row gap">
          <input
            inputMode="decimal"
            className="num-input"
            placeholder="答え"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (result === null ? check() : next())}
            disabled={result !== null}
            autoFocus
          />
          {p.unit && <span>{p.unit}</span>}
          {result === null && (
            <button className="btn primary" onClick={check}>
              答え合わせ
            </button>
          )}
        </div>
        {result !== null && (
          <div className={`feedback ${result ? 'ok' : 'ng'}`}>
            <strong>{result ? '⭕ 正解！' : `❌ 正解は ${p.answer}${p.unit ?? ''}`}</strong>
            <Md text={p.explanation} />
            <button className="btn primary block" onClick={() => next()}>
              次の問題
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

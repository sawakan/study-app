import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { McqRunner } from '../components/McqRunner'
import { useContent } from '../content'
import { shuffle, useLogs, useSrs, wrongItemIds } from '../lib/stats'
import { useApp } from '../state'
import type { Mcq } from '../types'

type Mode = 'random' | 'wrong' | 'new' | 'due'
const MODE_LABEL: Record<Mode, string> = {
  random: 'ランダム',
  new: 'まだ解いていない問題',
  wrong: '間違えた問題だけ',
  due: '復習の期限が来た問題',
}

export function Quiz() {
  const { exam } = useApp()
  const [params, setParams] = useSearchParams()
  const { mcqs } = useContent(exam)
  const logs = useLogs(exam)
  const srs = useSrs(exam)
  const [session, setSession] = useState<Mcq[] | null>(null)
  const [count, setCount] = useState(10)
  const [runKey, setRunKey] = useState(0)
  const cat = params.get('cat') || ''
  const mode = (params.get('mode') as Mode) || 'random'

  const categories = useMemo(() => [...new Set(mcqs.map((q) => q.category))], [mcqs])
  const pool = useMemo(() => {
    const base = mcqs.filter((q) => !cat || q.category === cat)
    const srsMap = new Map(srs.map((s) => [s.itemId, s]))
    switch (mode) {
      case 'wrong': {
        const w = wrongItemIds(logs)
        return base.filter((q) => w.has(q.id))
      }
      case 'new':
        return base.filter((q) => !srsMap.has(q.id))
      case 'due':
        return base.filter((q) => (srsMap.get(q.id)?.due ?? Infinity) <= Date.now())
      default:
        return base
    }
  }, [mcqs, cat, mode, logs, srs])


  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }

  if (session) {
    return (
      <div className="stack">
        <button className="btn ghost small" onClick={() => setSession(null)}>
          ← 問題の選び直し
        </button>
        <McqRunner key={runKey} items={session} speakable={exam === 'toeic'} />
      </div>
    )
  }

  return (
    <div className="stack">
      <h2>{exam === 'pdd' ? '4択問題（科目A形式）' : '4択問題（Part5 短文穴埋め）'}</h2>
      <div className="card stack">
        <label>
          出し方
          <div className="seg wide">
            {(Object.keys(MODE_LABEL) as Mode[]).map((m) => (
              <button key={m} className={mode === m ? 'on' : ''} onClick={() => set('mode', m)}>
                {MODE_LABEL[m]}
              </button>
            ))}
          </div>
        </label>
        <label>
          分野
          <select value={cat} onChange={(e) => set('cat', e.target.value)}>
            <option value="">すべての分野</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          問題数
          <div className="seg">
            {[5, 10, 20, 50].map((n) => (
              <button key={n} className={count === n ? 'on' : ''} onClick={() => setCount(n)}>
                {n}問
              </button>
            ))}
          </div>
        </label>
        <p className="muted">対象：{pool.length} 問</p>
        <button
          className="btn primary block"
          disabled={pool.length === 0}
          onClick={() => {
            setRunKey((k) => k + 1)
            setSession(shuffle(pool).slice(0, count))
          }}
        >
          はじめる
        </button>
        {pool.length === 0 && <p className="muted">この条件に合う問題はありません。条件を変えてみてください。</p>}
      </div>
    </div>
  )
}

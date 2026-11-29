import { useEffect, useState } from 'react'
import { McqRunner } from '../components/McqRunner'
import { useContent } from '../content'
import { db } from '../db'
import { cardToMcq } from '../lib/derived'
import { shuffle, wrongItemIds } from '../lib/stats'
import { useApp } from '../state'
import type { Mcq } from '../types'

/** 期限の来た復習 → 間違えた問題 → 新しい問題 の順に5問選ぶ */
async function pickFive(exam: 'pdd' | 'toeic', content: ReturnType<typeof useContent>): Promise<Mcq[]> {
  const srs = await db.srs.where('exam').equals(exam).toArray()
  const logs = await db.logs.where('exam').equals(exam).toArray()
  const srsMap = new Map(srs.map((s) => [s.itemId, s]))
  const now = Date.now()
  const cardQs = content.cards.map((c) => cardToMcq(c, content.cards))
  const all = [...content.mcqs, ...cardQs]
  const due = shuffle(all.filter((q) => (srsMap.get(q.id)?.due ?? Infinity) <= now))
  const wrongIds = wrongItemIds(logs)
  const wrong = shuffle(all.filter((q) => wrongIds.has(q.id)))
  const fresh = shuffle(all.filter((q) => !srsMap.has(q.id)))
  const rest = shuffle(all)
  const picked: Mcq[] = []
  for (const q of [...due.slice(0, 3), ...wrong.slice(0, 2), ...fresh, ...rest]) {
    if (picked.length >= 5) break
    if (!picked.some((p) => p.id === q.id)) picked.push(q)
  }
  return shuffle(picked)
}

export function Quick() {
  const { exam } = useApp()
  const content = useContent(exam)
  const [items, setItems] = useState<Mcq[] | null>(null)
  const [round, setRound] = useState(0)
  const [start, setStart] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const [done, setDone] = useState<{ correct: number; total: number } | null>(null)

  useEffect(() => {
    let alive = true
    setItems(null)
    setDone(null)
    pickFive(exam, content).then((x) => {
      if (!alive) return
      setItems(x)
      setStart(Date.now())
    })
    return () => {
      alive = false
    }
    // content は毎回作り直されるので、試験とラウンドが変わったときだけ選び直す
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, round, content.mcqs.length])

  useEffect(() => {
    if (done) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [done])

  const left = Math.max(0, 180 - Math.floor((now - start) / 1000))

  return (
    <div className="stack">
      <div className="row between">
        <h2>3分だけモード</h2>
        <span className={`timer ${left === 0 ? 'over' : ''}`}>
          ⏱ {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </span>
      </div>
      <p className="muted small-text">復習の期限が来たもの・間違えたもの・新しいものから自動で5問選びます。</p>
      {done ? (
        <div className="card center stack">
          <h3>
            {done.correct} / {done.total} 問正解
          </h3>
          <p className="muted">{done.correct === done.total ? '全問正解！' : '間違えた問題はまた出てきます。'}</p>
          <div className="row gap center">
            <button className="btn primary" onClick={() => setRound((r) => r + 1)}>
              もう5問
            </button>
          </div>
        </div>
      ) : items ? (
        <McqRunner key={round} items={items} speakable={exam === 'toeic'} showSummary={false} onFinish={setDone} />
      ) : (
        <div className="card center muted">問題を選んでいます…</div>
      )}
    </div>
  )
}

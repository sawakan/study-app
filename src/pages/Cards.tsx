import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useContent } from '../content'
import { shuffle, useSrs } from '../lib/stats'
import { speak, stopSpeaking } from '../lib/tts'
import { db } from '../db'
import { intervalLabel, review, type Grade } from '../srs'
import { useApp } from '../state'
import type { Card, SrsState } from '../types'

type Mode = 'due' | 'new' | 'all' | 'weak'

const MODE_LABEL: Record<Mode, string> = {
  due: '復習（期限が来たもの）',
  new: '新しいカード',
  all: 'すべてからランダム',
  weak: '苦手なカード',
}

export function Cards() {
  const { exam } = useApp()
  const [params, setParams] = useSearchParams()
  const { cards } = useContent(exam)
  const srs = useSrs(exam)
  const [session, setSession] = useState<Card[] | null>(null)
  const [reverse, setReverse] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const mode = (params.get('mode') as Mode) || 'due'
  const cat = params.get('cat') || ''

  const categories = useMemo(() => [...new Set(cards.map((c) => c.category))], [cards])
  const srsMap = useMemo(() => new Map(srs.map((s) => [s.itemId, s])), [srs])

  const pool = useMemo(() => {
    const now = Date.now()
    const base = cards.filter((c) => !cat || c.category === cat)
    switch (mode) {
      case 'due':
        return base.filter((c) => (srsMap.get(c.id)?.due ?? Infinity) <= now).sort((a, b) => srsMap.get(a.id)!.due - srsMap.get(b.id)!.due)
      case 'new':
        return base.filter((c) => !srsMap.has(c.id))
      case 'weak':
        return base.filter((c) => (srsMap.get(c.id)?.lapses ?? 0) > 0).sort((a, b) => srsMap.get(b.id)!.lapses - srsMap.get(a.id)!.lapses)
      default:
        return shuffle(base)
    }
  }, [cards, cat, mode, srsMap])


  if (session) {
    return <CardSession cards={session} reverse={reverse} autoSpeak={autoSpeak} srsMap={srsMap} onExit={() => setSession(null)} />
  }

  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }

  return (
    <div className="stack">
      <h2>一問一答カード</h2>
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
        {exam === 'toeic' && (
          <>
            <label className="check">
              <input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} />
              日本語 → 英語 で出す
            </label>
            <label className="check">
              <input type="checkbox" checked={autoSpeak} onChange={(e) => setAutoSpeak(e.target.checked)} />
              カードを出すたびに英語を読み上げる（音で覚えるのが聞き取りに効きます）
            </label>
          </>
        )}
        <p className="muted">対象：{pool.length} 枚（1回20枚まで）</p>
        <button className="btn primary block" disabled={pool.length === 0} onClick={() => setSession(pool.slice(0, 20))}>
          はじめる
        </button>
        {pool.length === 0 && mode === 'due' && <p className="muted">今は復習の期限が来たカードはありません。「新しいカード」から始めましょう。</p>}
      </div>
    </div>
  )
}

function CardSession({
  cards,
  reverse,
  autoSpeak,
  srsMap,
  onExit,
}: {
  cards: Card[]
  reverse: boolean
  autoSpeak: boolean
  srsMap: Map<string, SrsState>
  onExit: () => void
}) {
  const [queue, setQueue] = useState(cards)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(0)
  const card = queue[0]
  const isEn = card?.exam === 'toeic'

  useEffect(() => {
    if (card && isEn && autoSpeak && !reverse) speak(card.front, 'en')
    return () => stopSpeaking()
  }, [card, isEn, autoSpeak, reverse])

  if (!card) {
    return (
      <div className="card center stack">
        <h2>🎉 {done}枚 おわり！</h2>
        <p className="muted">「忘れた」カードは10分後、それ以外は覚え具合に応じて数日後にまた出てきます。</p>
        <button className="btn primary" onClick={onExit}>
          もどる
        </button>
      </div>
    )
  }

  async function grade(g: Grade) {
    await review(card.id, card.exam, g)
    await db.logs.add({ itemId: card.id, exam: card.exam, kind: 'card', category: card.category, correct: g > 0, at: Date.now() })
    setFlipped(false)
    setDone((d) => d + 1)
    // 「忘れた」はこの回の最後にもう一度
    setQueue((q) => (g === 0 ? [...q.slice(1), card] : q.slice(1)))
  }

  function flip() {
    setFlipped(true)
    if (isEn && autoSpeak) {
      if (reverse) speak(card.front, 'en')
      else if (card.example) speak(card.example, 'en')
    }
  }

  // 逆向きでは説明が問題になるので、別の呼び方（※以降）は隠す
  const front = reverse ? card.back.split('※')[0] : card.front
  const prev = srsMap.get(card.id)

  return (
    <div className="stack">
      <div className="row between">
        <button className="btn ghost small" onClick={onExit}>
          ← やめる
        </button>
        <span className="muted">残り {queue.length} 枚</span>
      </div>
      <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => !flipped && flip()}>
        <span className="tag">{card.category}</span>
        <div className={`fc-front ${isEn && !reverse ? 'en' : ''}`}>{front}</div>
        {isEn && card.sub && !reverse && <div className="muted">{card.sub}</div>}
        <button
          className="btn tiny ghost"
          onClick={(e) => {
            e.stopPropagation()
            speak(isEn ? card.front : front, isEn ? 'en' : 'ja')
          }}
        >
          🔊
        </button>
        {flipped ? (
          <div className="fc-back">
            <div className={reverse && isEn ? 'fc-answer en' : 'fc-answer'}>{reverse ? card.front : card.back}</div>
            {card.example && (
              <div className="example">
                <div className="en">{card.example}</div>
                <div className="muted">{card.exampleJa}</div>
              </div>
            )}
          </div>
        ) : (
          <div className="muted tap-hint">タップして答えを見る</div>
        )}
      </div>
      {flipped && (
        <div className="grades">
          {([
            [0, '忘れた', 'g0'],
            [1, '難しい', 'g1'],
            [2, 'できた', 'g2'],
            [3, '簡単', 'g3'],
          ] as [Grade, string, string][]).map(([g, label, cls]) => (
            <button key={g} className={`btn ${cls}`} onClick={() => grade(g)}>
              {label}
              <small>{intervalLabel(prev, g)}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

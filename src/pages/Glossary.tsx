import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useContent } from '../content'
import { useSrs } from '../lib/stats'
import { speak } from '../lib/tts'
import { useApp } from '../state'

export function Glossary() {
  const { exam } = useApp()
  const { cards } = useContent(exam)
  const srs = useSrs(exam)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const srsMap = useMemo(() => new Map(srs.map((s) => [s.itemId, s])), [srs])

  const hits = useMemo(() => {
    const k = q.trim().toLowerCase()
    if (!k) return cards
    return cards.filter((c) => [c.front, c.back, c.example ?? '', c.category].some((t) => t.toLowerCase().includes(k)))
  }, [cards, q])

  return (
    <div className="stack">
      <h2>{exam === 'pdd' ? '用語集' : '単語帳'}</h2>
      <input
        type="search"
        placeholder={exam === 'pdd' ? '用語や説明で検索（例：リネージ）' : '英単語や意味で検索'}
        value={q}
        onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
        autoFocus
      />
      <p className="muted small-text">{hits.length} 件</p>
      <div className="stack">
        {hits.map((c) => {
          const s = srsMap.get(c.id)
          const status = !s ? '未学習' : s.interval >= 6 ? '定着' : '学習中'
          return (
            <div key={c.id} className="card glossary-item">
              <div className="row between">
                <div>
                  <b className={c.exam === 'toeic' ? 'en big-word' : ''}>{c.front}</b> {c.sub && <span className="muted">（{c.sub}）</span>}
                  <button className="btn tiny ghost" onClick={() => speak(c.front, c.exam === 'toeic' ? 'en' : 'ja')}>
                    🔊
                  </button>
                </div>
                <span className={`status s-${status}`}>{status}</span>
              </div>
              <div>{c.back}</div>
              {c.example && (
                <div className="example">
                  <span className="en">{c.example}</span>
                  <button className="btn tiny ghost" onClick={() => speak(c.example!, 'en')}>
                    🔊
                  </button>
                  <div className="muted">{c.exampleJa}</div>
                </div>
              )}
              <div className="muted small-text">{c.category}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

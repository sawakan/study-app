import { useEffect, useMemo, useRef, useState } from 'react'
import { useContent } from '../content'
import { shuffle } from '../lib/stats'
import { sleep, speak, stopSpeaking, ttsSupported } from '../lib/tts'
import { useApp } from '../state'
import type { Card } from '../types'

/** 読み上げモード：画面を見なくても、耳だけで用語・単語を覚える */
export function Listen() {
  const { exam } = useApp()
  const { cards } = useContent(exam)
  const [cat, setCat] = useState('')
  const [random, setRandom] = useState(true)
  const [gap, setGap] = useState(1.5)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState<Card | null>(null)
  const [stage, setStage] = useState(0)
  const runId = useRef(0)
  const categories = useMemo(() => [...new Set(cards.map((c) => c.category))], [cards])

  useEffect(() => () => {
    runId.current++
    stopSpeaking()
  }, [])

  async function play() {
    const my = ++runId.current
    setPlaying(true)
    const list = cards.filter((c) => !cat || c.category === cat)
    const order = random ? shuffle(list) : list
    const alive = () => runId.current === my
    for (let loop = 0; alive(); loop++) {
      for (const c of order) {
        if (!alive()) return
        setCurrent(c)
        setStage(0)
        if (c.exam === 'toeic') {
          await speak(c.front, 'en')
          await sleep(gap * 1000)
          if (!alive()) return
          setStage(1)
          await speak(c.back.replace('※', ''), 'ja')
          await sleep(500)
          if (!alive()) return
          setStage(2)
          if (c.example) await speak(c.example, 'en')
          await sleep(500)
          if (!alive()) return
          if (c.example) await speak(c.example, 'en', { rate: 0.8 })
        } else {
          await speak(c.front, 'ja')
          await sleep(gap * 1000)
          if (!alive()) return
          setStage(1)
          await speak(c.back.replace('※', ''), 'ja')
        }
        await sleep(gap * 1000)
      }
    }
  }

  function stop() {
    runId.current++
    stopSpeaking()
    setPlaying(false)
  }

  if (!ttsSupported) return <p className="error">この端末のブラウザは読み上げに対応していません。</p>

  return (
    <div className="stack">
      <h2>読み上げモード</h2>
      <p className="muted">
        {exam === 'toeic'
          ? '英単語 → 少し間 → 意味 → 例文（ふつうの速さ → ゆっくり）の順に流れます。間のうちに意味を思い出しましょう。'
          : '用語 → 少し間 → 説明 の順に流れます。間のうちに説明を思い出しましょう。'}
      </p>
      {!playing && (
        <div className="card stack">
          <label>
            分野
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">すべての分野</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={random} onChange={(e) => setRandom(e.target.checked)} />
            ランダムな順番
          </label>
          <label>
            思い出すための間：{gap}秒
            <input type="range" min={0.5} max={5} step={0.5} value={gap} onChange={(e) => setGap(Number(e.target.value))} />
          </label>
        </div>
      )}
      {playing && current && (
        <div className="flashcard flipped listen-card">
          <span className="tag">{current.category}</span>
          <div className={`fc-front ${current.exam === 'toeic' ? 'en' : ''}`}>{current.front}</div>
          {stage >= 1 && <div className="fc-answer">{current.back}</div>}
          {stage >= 2 && current.example && (
            <div className="example">
              <div className="en">{current.example}</div>
              <div className="muted">{current.exampleJa}</div>
            </div>
          )}
        </div>
      )}
      <button className={`btn block ${playing ? '' : 'primary'}`} onClick={playing ? stop : play}>
        {playing ? '■ 止める' : '▶ 再生する'}
      </button>
      <p className="muted small-text">※ スマホでは画面を消すと止まることがあります。読み上げの速さと声は設定で変えられます。</p>
    </div>
  )
}

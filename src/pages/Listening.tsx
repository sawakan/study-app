import { useEffect, useMemo, useState } from 'react'
import { McqRunner } from '../components/McqRunner'
import { TOEIC_VOCAB } from '../content/toeic/vocab'
import { TOEIC_PART2, TOEIC_TALKS } from '../content/toeic/listening'
import { shuffle } from '../lib/stats'
import { currentGen, sleep, speak, stopSpeaking, ttsSupported } from '../lib/tts'
import { db } from '../db'
import { record } from '../srs'
import type { Part2Item, TalkSet } from '../types'

type Tab = 'p2' | 'p34' | 'dict'

export function Listening() {
  const [tab, setTab] = useState<Tab>('p2')
  useEffect(() => () => stopSpeaking(), [])
  if (!ttsSupported) return <p className="error">この端末のブラウザは読み上げに対応していないため、リスニング練習を使えません。</p>
  return (
    <div className="stack">
      <h2>リスニング</h2>
      <div className="seg wide">
        <button className={tab === 'p2' ? 'on' : ''} onClick={() => { stopSpeaking(); setTab('p2') }}>
          Part2 応答
        </button>
        <button className={tab === 'p34' ? 'on' : ''} onClick={() => { stopSpeaking(); setTab('p34') }}>
          Part3/4 会話・説明
        </button>
        <button className={tab === 'dict' ? 'on' : ''} onClick={() => { stopSpeaking(); setTab('dict') }}>
          書き取り
        </button>
      </div>
      {tab === 'p2' && <Part2 />}
      {tab === 'p34' && <Part34 />}
      {tab === 'dict' && <Dictation />}
      <p className="muted small-text">※ 音声は端末の読み上げ機能で作っています。本番の音声とは声や速さが違うので、公式問題集の音声とあわせて使ってください。</p>
    </div>
  )
}

function Part2() {
  const [queue, setQueue] = useState<Part2Item[]>(() => shuffle(TOEIC_PART2))
  const [picked, setPicked] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const item = queue[0]
  const layout = useMemo(() => {
    const order = shuffle([0, 1, 2])
    return { order, answer: order.indexOf(item.answer) }
  }, [item])

  async function play() {
    stopSpeaking()
    const gen = currentGen()
    setPlaying(true)
    await speak(item.question, 'en', { variant: 1, gen })
    await sleep(700)
    for (let i = 0; i < 3; i++) {
      await speak(`${'ABC'[i]}.`, 'en', { gen })
      await speak(item.choices[layout.order[i]], 'en', { gen })
      await sleep(400)
    }
    if (gen === currentGen()) setPlaying(false)
  }

  useEffect(() => {
    const t = setTimeout(play, 300)
    return () => {
      clearTimeout(t)
      stopSpeaking()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item])

  function choose(i: number) {
    if (picked !== null) return
    setPicked(i)
    const ok = i === layout.answer
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
    record(item.id, 'toeic', 'part2', 'Part2・応答問題', ok)
  }

  function next() {
    setPicked(null)
    setQueue((q) => (q.length > 1 ? q.slice(1) : shuffle(TOEIC_PART2)))
  }

  return (
    <div className="card stack">
      <div className="row between">
        <span className="tag">Part2・応答問題</span>
        <span className="muted small-text">
          今回 {score.ok}/{score.n}
        </span>
      </div>
      <p className="muted">質問と3つの応答が読まれます。最も自然な応答を選んでください。</p>
      <button className="btn" onClick={play} disabled={playing}>
        {playing ? '🔊 再生中…' : '🔁 もう一度聞く'}
      </button>
      <div className="row gap center">
        {[0, 1, 2].map((i) => {
          let cls = 'btn big-choice'
          if (picked !== null) {
            if (i === layout.answer) cls += ' correct'
            else if (i === picked) cls += ' wrong'
          }
          return (
            <button key={i} className={cls} onClick={() => choose(i)}>
              {'ABC'[i]}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <div className={`feedback ${picked === layout.answer ? 'ok' : 'ng'}`}>
          <strong>{picked === layout.answer ? '⭕ 正解！' : `❌ 正解は ${'ABC'[layout.answer]}`}</strong>
          <div className="script en">
            <div>
              <b>Q.</b> {item.question}
            </div>
            {layout.order.map((o, i) => (
              <div key={i} className={i === layout.answer ? 'correct-text' : ''}>
                <b>({'ABC'[i]})</b> {item.choices[o]}
              </div>
            ))}
          </div>
          <p>訳：{item.ja}</p>
          <p>{item.explanation}</p>
          <button className="btn primary block" onClick={next}>
            次の問題
          </button>
        </div>
      )}
    </div>
  )
}

async function playTalk(t: TalkSet) {
  const gen = currentGen()
  for (const line of t.lines) {
    await speak(line.text, 'en', { variant: line.speaker === 'W' ? 1 : 0, gen })
    await sleep(300)
  }
}

function Part34() {
  const [talk, setTalk] = useState<TalkSet | null>(null)
  const [showScript, setShowScript] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => () => stopSpeaking(), [])

  async function play(t: TalkSet) {
    stopSpeaking()
    setPlaying(true)
    await playTalk(t)
    setPlaying(false)
  }

  if (!talk) {
    return (
      <div className="stack">
        <p className="muted">コツ：音声が流れる前に設問を読んで、何を聞き取るかを決めておきましょう。</p>
        {TOEIC_TALKS.map((t) => (
          <button key={t.id} className="card list-item" onClick={() => { setTalk(t); setShowScript(false) }}>
            <b>
              Part{t.part}：{t.title}
            </b>
            <span className="muted small-text">{t.questions.length}問</span>
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="stack">
      <button className="btn ghost small" onClick={() => { stopSpeaking(); setTalk(null) }}>
        ← 一覧へ
      </button>
      <div className="card stack">
        <b>
          Part{talk.part}：{talk.title}
        </b>
        <div className="row gap">
          <button className="btn primary" onClick={() => play(talk)} disabled={playing}>
            {playing ? '🔊 再生中…' : '▶ 音声を再生'}
          </button>
          <button className="btn ghost" onClick={() => setShowScript((v) => !v)}>
            {showScript ? 'スクリプトを隠す' : 'スクリプトを見る'}
          </button>
        </div>
        {showScript && (
          <div className="script">
            {talk.lines.map((l, i) => (
              <div key={i} className="en">
                {l.speaker !== 'N' && <b>{l.speaker === 'M' ? '男性' : '女性'}：</b>}
                {l.text}
              </div>
            ))}
            <p className="muted">{talk.ja}</p>
          </div>
        )}
      </div>
      <McqRunner key={talk.id} items={talk.questions} kind="talk" speakable />
    </div>
  )
}

function normalizeWords(s: string) {
  return s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function Dictation() {
  const sentences = useMemo(() => shuffle(TOEIC_VOCAB.filter((c) => c.example)), [])
  const [i, setI] = useState(0)
  const [input, setInput] = useState('')
  const [checked, setChecked] = useState(false)
  const [slow, setSlow] = useState(false)
  const card = sentences[i % sentences.length]
  const target = card.example!

  useEffect(() => {
    const t = setTimeout(() => speak(target, 'en'), 300)
    return () => clearTimeout(t)
  }, [target])

  const want = normalizeWords(target)
  const got = normalizeWords(input)
  const hits = want.map((w, j) => got[j] === w || got.includes(w))
  const rate = hits.filter(Boolean).length / want.length

  async function check() {
    setChecked(true)
    await db.logs.add({ itemId: `dict-${card.id}`, exam: 'toeic', kind: 'dictation', category: '書き取り', correct: rate >= 0.9, at: Date.now() })
  }

  return (
    <div className="card stack">
      <span className="tag">書き取り（ディクテーション）</span>
      <p className="muted">流れた英文を書き取ってください。音と単語を結びつける練習で、聞き取りの土台をつくります。</p>
      <div className="row gap wrap">
        <button className="btn" onClick={() => speak(target, 'en', { rate: slow ? 0.7 : undefined })}>
          🔊 もう一度
        </button>
        <label className="check">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
          ゆっくり
        </label>
      </div>
      <textarea rows={3} value={input} onChange={(e) => setInput(e.target.value)} disabled={checked} placeholder="聞こえた英文を入力" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      {!checked ? (
        <button className="btn primary" onClick={check} disabled={!input.trim()}>
          答え合わせ
        </button>
      ) : (
        <div className={`feedback ${rate >= 0.9 ? 'ok' : 'ng'}`}>
          <strong>{Math.round(rate * 100)}% 聞き取れました</strong>
          <div className="dict-words en">
            {target.split(/\s+/).map((w, j) => (
              <span key={j} className={hits[j] ? 'hit' : 'miss'}>
                {w}{' '}
              </span>
            ))}
          </div>
          <p className="muted">{card.exampleJa}</p>
          <p className="small-text">
            キーワード：<b>{card.front}</b>（{card.back}）
          </p>
          <button
            className="btn primary block"
            onClick={() => {
              setI((x) => x + 1)
              setInput('')
              setChecked(false)
            }}
          >
            次の英文
          </button>
        </div>
      )}
    </div>
  )
}

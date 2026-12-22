import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Md } from '../lib/md'
import { choiceLabels } from '../lib/labels'
import { shuffle } from '../lib/stats'
import { speak, stopSpeaking } from '../lib/tts'
import { record } from '../srs'
import type { ItemKind, Mcq } from '../types'
import { AiExplain } from './AiExplain'

interface Props {
  items: Mcq[]
  kind?: ItemKind
  /** 問題文の上に出す見出し（長文など） */
  onFinish?: (result: { correct: number; total: number }) => void
  /** 英語の問題文を読み上げるボタンを出す */
  speakable?: boolean
  showSummary?: boolean
}

/** 選択肢を毎回並べ替えて表示する（正解の位置を覚えてしまわないように） */
function shuffled(q: Mcq) {
  const base = q.choices.map((_, i) => i)
  const order = q.fixed ? base : shuffle(base)
  return { order, answer: order.indexOf(q.answer) }
}

export function McqRunner({ items, kind = 'mcq', onFinish, speakable, showSummary = true }: Props) {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [results, setResults] = useState<boolean[]>([])
  const q = items[idx]
  const layout = useMemo(() => (q ? shuffled(q) : null), [q])

  useEffect(() => () => stopSpeaking(), [])

  if (!q || !layout) {
    if (!showSummary) return null
    const correct = results.filter(Boolean).length
    return (
      <div className="card center">
        <h2>おつかれさまでした</h2>
        <p className="big">
          {correct} / {results.length} 問正解
        </p>
        <p className="muted">間違えた問題は「間違えた問題だけ」モードや3分モードで、また出てきます。</p>
      </div>
    )
  }

  const labels = choiceLabels(q)
  const answered = picked !== null
  const isCorrect = answered && picked === layout.answer

  function choose(i: number) {
    if (answered) return
    setPicked(i)
    const ok = i === layout!.answer
    setResults((r) => [...r, ok])
    record(q.id, q.exam, kind, q.category, ok)
  }

  function next() {
    const n = idx + 1
    setPicked(null)
    setIdx(n)
    if (n >= items.length) {
      const all = results
      onFinish?.({ correct: all.filter(Boolean).length, total: all.length })
    }
  }

  return (
    <div className="card">
      <div className="row between muted small-text">
        <span className="tag">{q.category}</span>
        <span>
          {idx + 1} / {items.length}
        </span>
      </div>
      <div className="question">
        <Md text={q.question} />
        {speakable && (
          <button className="btn tiny ghost" onClick={() => speak(q.question.replace(/-{3,}/g, 'blank'), 'en')}>
            🔊
          </button>
        )}
      </div>
      <div className="choices">
        {layout.order.map((orig, i) => {
          let cls = 'choice'
          if (answered) {
            if (i === layout.answer) cls += ' correct'
            else if (i === picked) cls += ' wrong'
          }
          return (
            <button key={i} className={cls} onClick={() => choose(i)} disabled={answered && i !== picked && i !== layout.answer}>
              <span className="choice-label">{labels[i]}</span>
              <span>{q.choices[orig]}</span>
            </button>
          )
        })}
      </div>
      {answered && (
        <div className={`feedback ${isCorrect ? 'ok' : 'ng'}`}>
          <strong>{isCorrect ? '⭕ 正解！' : `❌ 不正解（正解は ${labels[layout.answer]}）`}</strong>
          <Md text={q.explanation} />
          {q.terms && q.terms.length > 0 && (
            <div className="row wrap terms">
              <span className="muted small-text">関連する用語：</span>
              {q.terms.map((t) => (
                <Link key={t} className="chip" to={`/glossary?q=${encodeURIComponent(t)}`}>
                  {t}
                </Link>
              ))}
            </div>
          )}
          <AiExplain q={{ ...q, choices: layout.order.map((o) => q.choices[o]), answer: layout.answer }} chosen={picked} />
          <button className="btn primary block" onClick={next}>
            {idx + 1 < items.length ? '次の問題へ' : '結果を見る'}
          </button>
        </div>
      )}
    </div>
  )
}

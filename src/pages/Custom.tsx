import { useState } from 'react'
import { MCQ_CATEGORIES, useCustomItems } from '../content'
import { hashId } from '../content/util'
import { db } from '../db'
import { useApp } from '../state'
import type { Card, CustomItem, Mcq } from '../types'

export function Custom() {
  const { exam } = useApp()
  const items = useCustomItems().filter((c) => c.data.exam === exam)
  const [type, setType] = useState<'mcq' | 'card'>('mcq')
  const [msg, setMsg] = useState('')

  // 4択
  const [question, setQuestion] = useState('')
  const [choices, setChoices] = useState(['', '', '', ''])
  const [answer, setAnswer] = useState(0)
  const [explanation, setExplanation] = useState('')
  const [category, setCategory] = useState(MCQ_CATEGORIES[exam][0])
  // カード
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [example, setExample] = useState('')

  async function add() {
    let item: CustomItem
    if (type === 'mcq') {
      if (!question.trim() || choices.some((c) => !c.trim())) return setMsg('問題文と4つの選択肢を入力してください')
      const data: Mcq = { id: `u-${hashId(question + Date.now())}`, exam, category, question, choices, answer, explanation }
      item = { id: data.id, type: 'mcq', data, source: 'user', createdAt: Date.now() }
      setQuestion('')
      setChoices(['', '', '', ''])
      setExplanation('')
    } else {
      if (!front.trim() || !back.trim()) return setMsg('表と裏を入力してください')
      const data: Card = { id: `u-${hashId(front + Date.now())}`, exam, category: '自作', front, back, example: example || undefined }
      item = { id: data.id, type: 'card', data, source: 'user', createdAt: Date.now() }
      setFront('')
      setBack('')
      setExample('')
    }
    await db.custom.put(item)
    setMsg('追加しました')
  }

  function exportCustom() {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `custom-${exam}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function importCustom(file: File) {
    try {
      const data = JSON.parse(await file.text()) as CustomItem[]
      const valid = data.filter((d) => d && d.id && (d.type === 'mcq' || d.type === 'card') && d.data?.exam)
      await db.custom.bulkPut(valid.map((d) => ({ ...d, source: 'import' as const })))
      setMsg(`${valid.length}件を読み込みました`)
    } catch {
      setMsg('読み込めませんでした。このアプリで書き出したファイルか確認してください。')
    }
  }

  return (
    <div className="stack">
      <h2>自分で問題を追加</h2>
      <div className="card stack">
        <div className="seg">
          <button className={type === 'mcq' ? 'on' : ''} onClick={() => setType('mcq')}>
            4択問題
          </button>
          <button className={type === 'card' ? 'on' : ''} onClick={() => setType('card')}>
            カード
          </button>
        </div>
        {type === 'mcq' ? (
          <>
            <label>
              分野
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {MCQ_CATEGORIES[exam].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              問題文（表やコードも書けます：Markdown）
              <textarea rows={3} value={question} onChange={(e) => setQuestion(e.target.value)} />
            </label>
            {choices.map((c, i) => (
              <label key={i} className="row gap">
                <input type="radio" name="ans" checked={answer === i} onChange={() => setAnswer(i)} title="正解" />
                <input value={c} placeholder={`選択肢${'ABCD'[i]}`} onChange={(e) => setChoices((cs) => cs.map((x, j) => (j === i ? e.target.value : x)))} />
              </label>
            ))}
            <p className="muted small-text">丸ボタンで正解を選んでください（表示のときは毎回並べ替えます）。</p>
            <label>
              解説
              <textarea rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
            </label>
          </>
        ) : (
          <>
            <label>
              表（用語・英単語）
              <input value={front} onChange={(e) => setFront(e.target.value)} />
            </label>
            <label>
              裏（説明・意味）
              <textarea rows={2} value={back} onChange={(e) => setBack(e.target.value)} />
            </label>
            {exam === 'toeic' && (
              <label>
                例文（任意）
                <input value={example} onChange={(e) => setExample(e.target.value)} />
              </label>
            )}
          </>
        )}
        <button className="btn primary" onClick={add}>
          追加する
        </button>
        {msg && <p className="success">{msg}</p>}
      </div>

      <div className="card stack">
        <h3>追加した問題（{items.length}件）</h3>
        <div className="row gap wrap">
          <button className="btn small" onClick={exportCustom} disabled={items.length === 0}>
            書き出す（JSON）
          </button>
          <label className="btn small">
            読み込む
            <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importCustom(e.target.files[0])} />
          </label>
        </div>
        {items.map((c) => (
          <div key={c.id} className="row between list-row">
            <span className="ellipsis">
              <span className="tag">{c.source === 'ai' ? 'AI' : c.source === 'import' ? '読込' : '自作'}</span>{' '}
              {'question' in c.data ? c.data.question : c.data.front}
            </span>
            <button className="btn tiny ghost" onClick={() => db.custom.delete(c.id)}>
              削除
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

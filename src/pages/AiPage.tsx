import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MCQ_CATEGORIES } from '../content'
import { hashId } from '../content/util'
import { db } from '../db'
import { askOnClaudeAi } from '../lib/aiPrompt'
import { Md } from '../lib/md'
import { useApp } from '../state'
import { EXAM_LABEL, type Mcq } from '../types'

const TOPIC_EXAMPLES: Record<string, string[]> = {
  pdd: ['データカタログとメタデータ管理', 'トランザクションの隔離性水準', 'SQLのウィンドウ関数', 'RAGの設計と評価', '個人情報保護法と仮名加工情報', '機械学習の評価指標'],
  toeic: ['動詞の時制（現在完了）', '前置詞と接続詞の区別', '品詞の判別（形容詞と副詞）', '関係代名詞', 'ビジネスメールの語彙'],
}

function jsonPrompt(exam: 'pdd' | 'toeic', topic: string, count: number) {
  return [
    `${EXAM_LABEL[exam]}の試験対策として、「${topic}」をテーマにしたオリジナルの4択問題を${count}問作ってください。`,
    exam === 'toeic' ? 'TOEIC Part 5 形式（英文の空欄は -------）で、解説は日本語。レベルは400〜600点。' : 'IPA「高度情報技術データ・AI試験」の科目A-2（専門知識）の水準。応用情報技術者試験の午前よりやや専門的に。',
    `category は次のどれか：${MCQ_CATEGORIES[exam].join('、')}`,
    '出力は次の形の JSON だけにしてください（説明文やコードブロックの記号は不要）：',
    '{"items":[{"category":"...","question":"...","choices":["...","...","...","..."],"answer":0,"explanation":"..."}]}',
    'answer は正解の選択肢の番号（0〜3）です。',
  ].join('\n')
}

export function AiPage() {
  const { exam, settings } = useApp()
  const [topic, setTopic] = useState('')
  const [count, setCount] = useState(5)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [preview, setPreview] = useState<Mcq[]>([])
  const [pasted, setPasted] = useState('')
  const [saved, setSaved] = useState(0)

  function toMcqs(items: Omit<Mcq, 'id' | 'exam'>[]): Mcq[] {
    return items.map((i) => ({
      ...i,
      id: `ai-${hashId(i.question + Date.now())}`,
      exam,
      category: MCQ_CATEGORIES[exam].includes(i.category) ? i.category : MCQ_CATEGORIES[exam][0],
    }))
  }

  async function generate() {
    if (!topic.trim()) return setErr('テーマを入力してください')
    setBusy(true)
    setErr('')
    setSaved(0)
    try {
      const { generateMcqs } = await import('../lib/ai')
      setPreview(toMcqs(await generateMcqs(settings.apiKey, settings.model, exam, topic, count, MCQ_CATEGORIES[exam])))
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  function parsePasted() {
    setErr('')
    setSaved(0)
    try {
      const text = pasted.replace(/^```(json)?/m, '').replace(/```\s*$/m, '')
      const data = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))
      const items = (data.items ?? []).filter(
        (i: Mcq) => typeof i.question === 'string' && Array.isArray(i.choices) && i.choices.length >= 2 && Number.isInteger(i.answer) && i.answer < i.choices.length,
      )
      if (items.length === 0) throw new Error('問題が見つかりませんでした')
      setPreview(toMcqs(items))
    } catch (e) {
      setErr(`読み込めませんでした：${e instanceof Error ? e.message : String(e)}`)
    }
  }

  async function save() {
    await db.custom.bulkPut(preview.map((q) => ({ id: q.id, type: 'mcq' as const, data: q, source: 'ai' as const, createdAt: Date.now() })))
    setSaved(preview.length)
    setPreview([])
  }

  return (
    <div className="stack">
      <h2>AIで問題を作る</h2>
      <div className="card stack">
        <label>
          テーマ
          <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="例：データカタログとメタデータ管理" />
        </label>
        <div className="row wrap">
          {TOPIC_EXAMPLES[exam].map((t) => (
            <button key={t} className="chip" onClick={() => setTopic(t)}>
              {t}
            </button>
          ))}
        </div>
        <label>
          問題数
          <div className="seg">
            {[3, 5, 10].map((n) => (
              <button key={n} className={count === n ? 'on' : ''} onClick={() => setCount(n)}>
                {n}問
              </button>
            ))}
          </div>
        </label>
      </div>

      <div className="card stack">
        <h3>方法1：アプリの中で作る（APIキーが必要）</h3>
        {settings.apiKey ? (
          <button className="btn primary" onClick={generate} disabled={busy}>
            {busy ? 'AIが問題を作っています…（数十秒かかります）' : '🤖 問題を作る'}
          </button>
        ) : (
          <p className="muted">
            APIキーが未設定です。<Link to="/settings">設定</Link>で入力すると使えます（API の利用料は Claude の月額プランとは別にかかります）。
          </p>
        )}
      </div>

      <div className="card stack">
        <h3>方法2：claude.ai で作って貼り付ける（追加料金なし）</h3>
        <ol className="small-text">
          <li>下のボタンで依頼文をコピーし、claude.ai を開きます</li>
          <li>Claude の回答（JSON）をすべてコピーします</li>
          <li>下の欄に貼り付けて「読み込む」を押します</li>
        </ol>
        <button className="btn" onClick={() => (topic.trim() ? askOnClaudeAi(jsonPrompt(exam, topic, count)) : setErr('テーマを入力してください'))}>
          💬 依頼文をコピーして claude.ai を開く
        </button>
        <textarea rows={5} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder='{"items":[...]} を貼り付け' />
        <button className="btn" onClick={parsePasted} disabled={!pasted.trim()}>
          読み込む
        </button>
      </div>

      {err && <p className="error">{err}</p>}
      {saved > 0 && (
        <p className="success">
          {saved}問を保存しました。<Link to="/quiz?mode=new">4択問題の「まだ解いていない問題」</Link>から解けます。
        </p>
      )}

      {preview.length > 0 && (
        <div className="stack">
          <div className="row between">
            <h3>できた問題（{preview.length}問）</h3>
            <button className="btn primary" onClick={save}>
              保存する
            </button>
          </div>
          <p className="muted small-text">AIが作った問題には誤りが含まれることがあります。解説が正しいか確かめながら使ってください。</p>
          {preview.map((q, i) => (
            <div key={q.id} className="card">
              <div className="row between">
                <span className="tag">{q.category}</span>
                <button className="btn tiny ghost" onClick={() => setPreview((p) => p.filter((_, j) => j !== i))}>
                  削除
                </button>
              </div>
              <Md text={q.question} />
              <ol type="A">
                {q.choices.map((c, j) => (
                  <li key={j} className={j === q.answer ? 'correct-text' : ''}>
                    {c}
                  </li>
                ))}
              </ol>
              <Md text={q.explanation} className="muted small-text" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

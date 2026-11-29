import { useState } from 'react'
import { askOnClaudeAi, buildExplainPrompt } from '../lib/aiPrompt'
import { Md } from '../lib/md'
import { useApp } from '../state'
import type { Mcq } from '../types'

/** 解答後に出す「AIに解説してもらう」ボタン */
export function AiExplain({ q, chosen }: { q: Mcq; chosen: number | null }) {
  const { exam, settings } = useApp()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const prompt = buildExplainPrompt(exam, q, chosen)

  async function run() {
    setBusy(true)
    setErr('')
    try {
      const { explainWithApi } = await import('../lib/ai')
      setText(await explainWithApi(settings.apiKey, settings.model, prompt))
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ai-box">
      <div className="row wrap">
        {settings.apiKey ? (
          <button className="btn small" onClick={run} disabled={busy}>
            {busy ? 'AIが解説を書いています…' : '🤖 AIにくわしく解説してもらう'}
          </button>
        ) : null}
        <button className="btn small ghost" onClick={() => askOnClaudeAi(prompt)} title="質問文をコピーして claude.ai を開きます">
          💬 Claudeに聞く（claude.ai）
        </button>
      </div>
      {err && <p className="error">{err}</p>}
      {text && <Md text={text} className="ai-text" />}
    </div>
  )
}

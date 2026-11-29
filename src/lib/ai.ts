import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { z } from 'zod'
import type { Exam, Mcq } from '../types'
import { EXAM_CONTEXT } from './aiPrompt'


function client(apiKey: string) {
  // 個人用アプリのため、APIキーは利用者の端末内にだけ保存し、ブラウザから直接呼び出す
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
}

/** 断られたとき別モデルで答え直す設定（対応モデルのみ） */
function fallbackParams(model: string) {
  if (model === 'claude-opus-5-5' || model === 'claude-sonnet-5-5') {
    return { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
  }
  return {}
}

function friendlyError(e: unknown): Error {
  if (e instanceof Anthropic.AuthenticationError) return new Error('APIキーが正しくありません。設定画面で確認してください。')
  if (e instanceof Anthropic.RateLimitError) return new Error('利用の上限に達しました。少し待ってから試してください。')
  if (e instanceof Anthropic.BadRequestError) return new Error(`リクエストに問題がありました：${e.message}`)
  if (e instanceof Anthropic.APIConnectionError) return new Error('通信できませんでした。ネット接続を確認してください。')
  if (e instanceof Anthropic.APIError) return new Error(`APIエラー（${e.status}）：${e.message}`)
  return e instanceof Error ? e : new Error(String(e))
}


function textOf(content: { type: string; text?: string }[]): string {
  return content
    .filter((b) => b.type === 'text')
    .map((b) => b.text ?? '')
    .join('')
}

export async function explainWithApi(apiKey: string, model: string, prompt: string): Promise<string> {
  try {
    const res = await client(apiKey).beta.messages.create({
      model,
      max_tokens: 4000,
      output_config: { effort: 'low' },
      messages: [{ role: 'user', content: prompt }],
      ...fallbackParams(model),
    })
    if (res.stop_reason === 'refusal') return 'この問題には回答できませんでした。'
    return textOf(res.content as { type: string; text?: string }[])
  } catch (e) {
    throw friendlyError(e)
  }
}

const GeneratedSchema = z.object({
  items: z.array(
    z.object({
      category: z.string(),
      question: z.string(),
      choices: z.array(z.string()),
      answer: z.number().int(),
      explanation: z.string(),
    }),
  ),
})

export async function generateMcqs(
  apiKey: string,
  model: string,
  exam: Exam,
  topic: string,
  count: number,
  categories: string[],
): Promise<Omit<Mcq, 'id' | 'exam'>[]> {
  const style =
    exam === 'pdd'
      ? '科目A形式の4択問題。応用情報技術者試験・データベーススペシャリスト試験の午前問題と同じ水準で、実務の場面を想定した問題にする。'
      : 'TOEIC Part 5 形式（短文穴埋め、空欄は「-------」）の4択問題。問題文は英語、解説は日本語。初級〜中級（400〜600点）レベル。'
  const prompt = [
    `${EXAM_CONTEXT[exam]}向けのオリジナル練習問題を${count}問作ってください。`,
    `テーマ：${topic}`,
    style,
    '条件：',
    '- 選択肢はちょうど4つ。正解は1つだけで、誤りの選択肢もそれらしく作る',
    '- answer は正解の選択肢の番号（0〜3）',
    '- 正解の位置が偏らないようにする',
    '- explanation は日本語で、正解の根拠と誤りの選択肢が違う理由を書く（200字程度）',
    `- category は次のどれかを使う：${categories.join('、')}`,
    '- 実在の試験問題をそのまま写さない',
  ].join('\n')
  try {
    const res = await client(apiKey).beta.messages.parse({
      model,
      max_tokens: 16000,
      output_config: { effort: 'medium', format: zodOutputFormat(GeneratedSchema) },
      messages: [{ role: 'user', content: prompt }],
      ...fallbackParams(model),
    })
    if (res.stop_reason === 'refusal') throw new Error('問題を作れませんでした。テーマを変えて試してください。')
    const out = res.parsed_output
    if (!out) throw new Error('結果を読み取れませんでした。もう一度試してください。')
    return out.items.filter((i) => i.choices.length === 4 && i.answer >= 0 && i.answer < 4)
  } catch (e) {
    throw friendlyError(e)
  }
}

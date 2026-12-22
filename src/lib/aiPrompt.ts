// AI まわりの軽い部分（SDK を読み込まずに使えるもの）
import type { Exam, Mcq } from '../types'
import { choiceLabels } from './labels'

export const MODEL_OPTIONS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5（高品質・標準）' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5（速い・中くらいの料金）' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5（最も安い）' },
]

export const EXAM_CONTEXT: Record<Exam, string> = {
  pdd:
    'IPA「高度情報技術データ・AI試験（DA）」と「データマネジメント試験（DM）」（2027年度に始まる新試験。DA は応用情報・高度試験を再編した専門レベル、DM は基本レベル。データマネジメント、データ基盤、データベース、AI活用、統計が中心）',
  toeic: 'TOEIC Listening & Reading Test（学習者は現在285点、目標500点の初級者）',
}

export function buildExplainPrompt(exam: Exam, q: Mcq, chosen: number | null): string {
  const labels = choiceLabels(q)
  const choices = q.choices.map((c, i) => `${labels[i]}. ${c}`).join('\n')
  return [
    `${EXAM_CONTEXT[exam]}の学習中です。次の問題について、初めて学ぶ人にもわかるように日本語で解説してください。`,
    '',
    `【問題】\n${q.question}`,
    `【選択肢】\n${choices}`,
    `【正解】${labels[q.answer]}`,
    chosen !== null && chosen !== q.answer ? `【私の解答】${labels[chosen]}（不正解）` : '',
    `【元の解説】${q.explanation}`,
    '',
    '次の順で、全体で400字程度にまとめてください：',
    chosen !== null && chosen !== q.answer ? '1. 私が選んだ選択肢がなぜ違うのか' : '1. 正解の根拠',
    '2. 他の選択肢がなぜ違うのか（一言ずつ）',
    '3. 覚え方のコツや、似た問題で狙われるポイント',
  ]
    .filter(Boolean)
    .join('\n')
}

/** APIキーがないとき：質問文をコピーして claude.ai を開く */
export async function askOnClaudeAi(prompt: string) {
  try {
    await navigator.clipboard.writeText(prompt)
  } catch {
    /* コピーできなくても開く */
  }
  const q = prompt.length > 1800 ? prompt.slice(0, 1800) : prompt
  window.open(`https://claude.ai/new?q=${encodeURIComponent(q)}`, '_blank', 'noopener')
}

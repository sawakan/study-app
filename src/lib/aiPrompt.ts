// AI まわりの軽い部分（SDK を読み込まずに使えるもの）
import type { Exam, Mcq } from '../types'

export const MODEL_OPTIONS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5（高品質・標準）' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5（速い・中くらいの料金）' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5（最も安い）' },
]

export const EXAM_CONTEXT: Record<Exam, string> = {
  pdd:
    'IPA「プロフェッショナルデジタルスキル（データ・AI）試験（仮称）」（応用情報技術者試験と高度試験を再編した新試験。データマネジメント、データベース、データ基盤、AI・機械学習、統計、データガバナンスが中心）',
  toeic: 'TOEIC Listening & Reading Test（学習者は現在285点、目標500点の初級者）',
}

export function buildExplainPrompt(exam: Exam, q: Mcq, chosen: number | null): string {
  const choices = q.choices.map((c, i) => `${'ABCD'[i]}. ${c}`).join('\n')
  return [
    `${EXAM_CONTEXT[exam]}の学習中です。次の問題について、初めて学ぶ人にもわかるように日本語で解説してください。`,
    '',
    `【問題】\n${q.question}`,
    `【選択肢】\n${choices}`,
    `【正解】${'ABCD'[q.answer]}`,
    chosen !== null && chosen !== q.answer ? `【私の解答】${'ABCD'[chosen]}（不正解）` : '',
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

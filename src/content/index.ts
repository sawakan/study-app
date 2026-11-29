import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import type { Card, Exam, Mcq, Passage } from '../types'
import { PDD_CARDS } from './pdd/cards'
import { PDD_MCQS } from './pdd/mcq'
import { PDD_PASSAGES } from './pdd/passages'
import { TOEIC_PART5 } from './toeic/part5'
import { TOEIC_PART7 } from './toeic/part7'
import { TOEIC_VOCAB } from './toeic/vocab'

export const BUILTIN_CARDS: Record<Exam, Card[]> = { pdd: PDD_CARDS, toeic: TOEIC_VOCAB }
export const BUILTIN_MCQS: Record<Exam, Mcq[]> = { pdd: PDD_MCQS, toeic: TOEIC_PART5 }
export const PASSAGES: Record<Exam, Passage[]> = { pdd: PDD_PASSAGES, toeic: TOEIC_PART7 }

/** 分野の一覧（AIの問題作成・自作問題で使う） */
export const MCQ_CATEGORIES: Record<Exam, string[]> = {
  pdd: ['データマネジメント', 'データ基盤', 'データベース技術', '正規化・ER', 'SQL', 'AI・機械学習', '生成AI', '統計・分析', 'セキュリティ・法規'],
  toeic: ['Part5・品詞', 'Part5・動詞の形', 'Part5・前置詞・接続詞', 'Part5・代名詞・関係詞', 'Part5・語彙'],
}

export function useCustomItems() {
  return useLiveQuery(() => db.custom.toArray(), [], [])
}

/** 組み込み＋自作・AI作成の問題 */
export function useContent(exam: Exam) {
  const custom = useCustomItems()
  const cards = [...BUILTIN_CARDS[exam], ...custom.filter((c) => c.type === 'card' && c.data.exam === exam).map((c) => c.data as Card)]
  const mcqs = [...BUILTIN_MCQS[exam], ...custom.filter((c) => c.type === 'mcq' && c.data.exam === exam).map((c) => c.data as Mcq)]
  return { cards, mcqs, passages: PASSAGES[exam] }
}

/** すべての問題（カテゴリ名や問題文を引くため） */
export function allItemsIndex(custom: { data: Card | Mcq }[]) {
  const map = new Map<string, Card | Mcq>()
  for (const e of ['pdd', 'toeic'] as Exam[]) {
    BUILTIN_CARDS[e].forEach((c) => map.set(c.id, c))
    BUILTIN_MCQS[e].forEach((q) => map.set(q.id, q))
    PASSAGES[e].forEach((p) => p.questions.forEach((q) => map.set(q.id, q)))
  }
  custom.forEach((c) => map.set(c.data.id, c.data))
  return map
}

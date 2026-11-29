import { db } from './db'
import type { Exam, ItemKind, SrsState } from './types'

const DAY = 24 * 60 * 60 * 1000

export type Grade = 0 | 1 | 2 | 3 // 0:忘れた 1:難しい 2:できた 3:簡単

/** SM-2 を簡略化した復習間隔の計算 */
export function nextState(prev: SrsState | undefined, itemId: string, exam: Exam, grade: Grade, now = Date.now()): SrsState {
  const s: SrsState = prev ?? { itemId, exam, ease: 2.5, interval: 0, due: now, reps: 0, lapses: 0 }
  let { ease, interval, reps, lapses } = s
  if (grade === 0) {
    lapses += 1
    reps = 0
    interval = 0
    ease = Math.max(1.3, ease - 0.2)
    // 10分後にもう一度
    return { ...s, ease, interval, reps, lapses, due: now + 10 * 60 * 1000 }
  }
  reps += 1
  if (reps === 1) interval = grade === 3 ? 3 : 1
  else if (reps === 2) interval = grade === 1 ? 3 : 6
  else interval = Math.round(interval * (grade === 1 ? 1.2 : grade === 3 ? ease * 1.3 : ease))
  ease = Math.max(1.3, ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0))
  return { ...s, ease, interval, reps, lapses, due: now + interval * DAY }
}

export async function review(itemId: string, exam: Exam, grade: Grade) {
  const prev = await db.srs.get(itemId)
  await db.srs.put(nextState(prev, itemId, exam, grade))
}

/** 解答を記録し、問題形式にも復習間隔を適用する */
export async function record(itemId: string, exam: Exam, kind: ItemKind, category: string, correct: boolean) {
  await db.logs.add({ itemId, exam, kind, category, correct, at: Date.now() })
  if (kind !== 'calc' && kind !== 'dictation') await review(itemId, exam, correct ? 2 : 0)
}

export function intervalLabel(prev: SrsState | undefined, grade: Grade): string {
  const n = nextState(prev, 'x', 'pdd', grade, 0)
  if (n.interval === 0) return '10分'
  return `${n.interval}日`
}

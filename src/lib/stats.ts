import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import type { Exam, LogEntry, SrsState } from '../types'

export const dayKey = (t: number | Date) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function useLogs(exam?: Exam): LogEntry[] {
  return useLiveQuery(() => (exam ? db.logs.where('exam').equals(exam).toArray() : db.logs.toArray()), [exam], [])
}

export function useSrs(exam?: Exam): SrsState[] {
  return useLiveQuery(() => (exam ? db.srs.where('exam').equals(exam).toArray() : db.srs.toArray()), [exam], [])
}

/** 連続学習日数（今日まだ学習していなくても、昨日まで続いていれば数える） */
export function streak(logs: LogEntry[]): number {
  const days = new Set(logs.map((l) => dayKey(l.at)))
  const d = new Date()
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (days.has(dayKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function todayCount(logs: LogEntry[], exam?: Exam) {
  const k = dayKey(Date.now())
  return logs.filter((l) => dayKey(l.at) === k && (!exam || l.exam === exam)).length
}

export interface CategoryStat {
  category: string
  total: number
  correct: number
  rate: number
  /** 直近20回の正答率 */
  recentRate: number
}

export function categoryStats(logs: LogEntry[]): CategoryStat[] {
  const by = new Map<string, LogEntry[]>()
  for (const l of logs) {
    if (!by.has(l.category)) by.set(l.category, [])
    by.get(l.category)!.push(l)
  }
  return [...by.entries()]
    .map(([category, ls]) => {
      const correct = ls.filter((l) => l.correct).length
      const recent = [...ls].sort((a, b) => b.at - a.at).slice(0, 20)
      return {
        category,
        total: ls.length,
        correct,
        rate: correct / ls.length,
        recentRate: recent.filter((l) => l.correct).length / recent.length,
      }
    })
    .sort((a, b) => a.recentRate - b.recentRate)
}

/** 弱点の分野を練習するページ */
export function practiceLink(category: string): string {
  if (category.startsWith('単語')) return '/cards?mode=weak'
  if (category.startsWith('科目B')) return '/passage'
  return `/quiz?cat=${encodeURIComponent(category)}`
}

export function daysUntil(date: string): number {
  const t = new Date(`${date}T00:00:00`).getTime()
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.ceil((t - now.getTime()) / 86400000)
}

/** 直近の解答で、最後に間違えた問題のID */
export function wrongItemIds(logs: LogEntry[]): Set<string> {
  const last = new Map<string, LogEntry>()
  for (const l of [...logs].sort((a, b) => a.at - b.at)) last.set(l.itemId, l)
  return new Set([...last.values()].filter((l) => !l.correct).map((l) => l.itemId))
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

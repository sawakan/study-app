export type Exam = 'pdd' | 'toeic'

export const EXAM_LABEL: Record<Exam, string> = {
  pdd: 'データ・AI',
  toeic: 'TOEIC',
}

export interface Card {
  id: string
  exam: Exam
  category: string
  front: string
  back: string
  /** 英単語の品詞など */
  sub?: string
  example?: string
  exampleJa?: string
}

export interface Mcq {
  id: string
  exam: Exam
  category: string
  question: string
  choices: string[]
  answer: number
  explanation: string
  terms?: string[]
}

export interface Passage {
  id: string
  exam: Exam
  category: string
  title: string
  body: string
  minutes: number
  questions: Mcq[]
}

export interface SqlTask {
  id: string
  title: string
  prompt: string
  answerSql: string
  hint: string
  explanation: string
  /** 行の並び順も判定するか */
  ordered?: boolean
}

export interface Part2Item {
  id: string
  question: string
  choices: [string, string, string]
  answer: number
  ja: string
  explanation: string
}

export interface TalkLine {
  speaker: 'M' | 'W' | 'N'
  text: string
}

export interface TalkSet {
  id: string
  part: 3 | 4
  title: string
  lines: TalkLine[]
  ja: string
  questions: Mcq[]
}

export type ItemKind = 'card' | 'mcq' | 'passage' | 'sql' | 'calc' | 'part2' | 'talk' | 'dictation'

export interface SrsState {
  itemId: string
  exam: Exam
  ease: number
  interval: number // 日
  due: number // epoch ms
  reps: number
  lapses: number
}

export interface LogEntry {
  id?: number
  itemId: string
  exam: Exam
  kind: ItemKind
  category: string
  correct: boolean
  at: number
}

export interface CustomItem {
  id: string
  type: 'card' | 'mcq'
  data: Card | Mcq
  source: 'user' | 'ai' | 'import'
  createdAt: number
}

export interface Settings {
  examDate: Record<Exam, string> // YYYY-MM-DD
  dailyGoal: Record<Exam, number> // 1日の解答数
  reminderTime: string // HH:MM
  apiKey: string
  model: string
  ttsRate: number
  ttsVoiceEn: string
  ttsVoiceJa: string
}

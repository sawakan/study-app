import type { Card, Mcq } from '../types'
import { shuffle } from './stats'

/** 用語カード・単語カードから4択問題を作る（3分モードで使う） */
export function cardToMcq(card: Card, pool: Card[]): Mcq {
  const same = pool.filter((c) => c.id !== card.id && c.category === card.category)
  const others = pool.filter((c) => c.id !== card.id && c.category !== card.category)
  const wrong = [...shuffle(same), ...shuffle(others)].filter((c, i, arr) => arr.findIndex((x) => x.back === c.back) === i).slice(0, 3)
  if (card.exam === 'toeic') {
    return {
      id: card.id,
      exam: 'toeic',
      category: `単語・${card.category}`,
      question: `**${card.front}**（${card.sub ?? ''}）の意味は？`,
      choices: [card.back, ...wrong.map((w) => w.back)],
      answer: 0,
      explanation: `**${card.front}** = ${card.back}\n\n${card.example ?? ''}\n${card.exampleJa ?? ''}`,
    }
  }
  return {
    id: card.id,
    exam: 'pdd',
    category: card.category,
    question: `次の説明に当てはまる用語はどれか。\n\n> ${card.back}`,
    choices: [card.front, ...wrong.map((w) => w.front)],
    answer: 0,
    explanation: `**${card.front}**：${card.back}`,
    terms: [card.front],
  }
}

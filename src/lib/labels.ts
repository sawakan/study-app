import type { Mcq } from '../types'

/** 選択肢の記号。科目Bの組合せ問題は本番と同じア〜コ */
export const choiceLabels = (q: Pick<Mcq, 'fixed'>): string => (q.fixed ? 'アイウエオカキクケコ' : 'ABCD')

// 計算ドリル：問題をコードで生成するので何度でも新しい数値で練習できる
export interface CalcProblem {
  genId: string
  category: string
  question: string
  /** 正解（数値） */
  answer: number
  /** 許容誤差 */
  tolerance: number
  unit?: string
  explanation: string
}

const ri = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
const r2 = (x: number) => Math.round(x * 100) / 100
const r3 = (x: number) => Math.round(x * 1000) / 1000
const r5 = (x: number) => Math.round(x * 100000) / 100000

type Gen = { id: string; title: string; category: string; make: () => CalcProblem }

function confusion() {
  const tp = ri(20, 90), fn = ri(5, 40), fp = ri(5, 40), tn = ri(50, 300)
  const table = `|  | 予測：陽性 | 予測：陰性 |\n|---|---|---|\n| 実際：陽性 | TP=${tp} | FN=${fn} |\n| 実際：陰性 | FP=${fp} | TN=${tn} |`
  return { tp, fn, fp, tn, table }
}

export const GENERATORS: Gen[] = [
  {
    id: 'precision',
    title: '適合率（Precision）',
    category: '評価指標',
    make() {
      const { tp, fp, table } = confusion()
      const ans = tp / (tp + fp)
      return {
        genId: this.id, category: this.category,
        question: `次の混同行列から**適合率（Precision）**を求めよ（小数第3位まで）。\n\n${table}`,
        answer: r3(ans), tolerance: 0.0015,
        explanation: `適合率 = TP ÷ (TP + FP) = ${tp} ÷ (${tp} + ${fp}) = **${r3(ans)}**\n「陽性と予測したもののうち、本当に陽性だった割合」。誤検知（FP）を減らしたいときに重視する。`,
      }
    },
  },
  {
    id: 'recall',
    title: '再現率（Recall）',
    category: '評価指標',
    make() {
      const { tp, fn, table } = confusion()
      const ans = tp / (tp + fn)
      return {
        genId: this.id, category: this.category,
        question: `次の混同行列から**再現率（Recall）**を求めよ（小数第3位まで）。\n\n${table}`,
        answer: r3(ans), tolerance: 0.0015,
        explanation: `再現率 = TP ÷ (TP + FN) = ${tp} ÷ (${tp} + ${fn}) = **${r3(ans)}**\n「本当に陽性のもののうち、見つけられた割合」。見逃し（FN）を減らしたいとき（病気の検査など）に重視する。`,
      }
    },
  },
  {
    id: 'f1',
    title: 'F値（F1スコア）',
    category: '評価指標',
    make() {
      const { tp, fn, fp, table } = confusion()
      const p = tp / (tp + fp), r = tp / (tp + fn)
      const ans = (2 * p * r) / (p + r)
      return {
        genId: this.id, category: this.category,
        question: `次の混同行列から**F値（F1スコア）**を求めよ（小数第3位まで）。\n\n${table}`,
        answer: r3(ans), tolerance: 0.002,
        explanation: `適合率 P = ${tp}/(${tp}+${fp}) = ${r3(p)}、再現率 R = ${tp}/(${tp}+${fn}) = ${r3(r)}\nF1 = 2PR ÷ (P + R) = **${r3(ans)}**\n（別解：F1 = 2TP ÷ (2TP + FP + FN) = ${2 * tp}/(${2 * tp}+${fp}+${fn})）`,
      }
    },
  },
  {
    id: 'accuracy',
    title: '正解率（Accuracy）',
    category: '評価指標',
    make() {
      const { tp, fn, fp, tn, table } = confusion()
      const ans = (tp + tn) / (tp + fn + fp + tn)
      return {
        genId: this.id, category: this.category,
        question: `次の混同行列から**正解率（Accuracy）**を求めよ（小数第3位まで）。\n\n${table}`,
        answer: r3(ans), tolerance: 0.0015,
        explanation: `正解率 = (TP + TN) ÷ 全体 = (${tp} + ${tn}) ÷ ${tp + fn + fp + tn} = **${r3(ans)}**\n陽性が極端に少ないデータ（不均衡データ）では、正解率だけでは性能を正しく評価できない点に注意。`,
      }
    },
  },
  {
    id: 'mean-var',
    title: '平均・分散・標準偏差',
    category: '統計',
    make() {
      const n = ri(4, 6)
      const xs = Array.from({ length: n }, () => ri(1, 20))
      const mean = xs.reduce((a, b) => a + b, 0) / n
      const v = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / n
      const kind = pick(['分散', '標準偏差'] as const)
      const ans = kind === '分散' ? v : Math.sqrt(v)
      return {
        genId: this.id, category: this.category,
        question: `データ ${xs.join(', ')} の**${kind}**（母集団として計算）を求めよ（小数第2位まで）。`,
        answer: r2(ans), tolerance: 0.006,
        explanation: `平均 = ${xs.join('+')} ÷ ${n} = ${r3(mean)}\n分散 = Σ(x − 平均)² ÷ n = ${r3(v)}${kind === '標準偏差' ? `\n標準偏差 = √分散 = **${r2(ans)}**` : `（**${r2(ans)}**）`}\n※標本から母集団の分散を推定する「不偏分散」なら、n ではなく n−1 で割る。`,
      }
    },
  },
  {
    id: 'median',
    title: '中央値',
    category: '統計',
    make() {
      const n = pick([5, 6, 7, 8])
      const xs = Array.from({ length: n }, () => ri(1, 99))
      const s = [...xs].sort((a, b) => a - b)
      const ans = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2
      return {
        genId: this.id, category: this.category,
        question: `データ ${xs.join(', ')} の**中央値**を求めよ。`,
        answer: ans, tolerance: 0.001,
        explanation: `小さい順に並べると ${s.join(', ')}。\n${n}個なので${n % 2 ? `真ん中（${(n + 1) / 2}番目）` : `真ん中の2つ（${n / 2}番目と${n / 2 + 1}番目）の平均`} → **${ans}**\n中央値は外れ値の影響を受けにくい。`,
      }
    },
  },
  {
    id: 'zscore',
    title: '標準化（zスコア）',
    category: '前処理',
    make() {
      const mu = ri(40, 70), sd = ri(5, 15), x = mu + ri(-25, 25)
      const ans = (x - mu) / sd
      return {
        genId: this.id, category: this.category,
        question: `平均 ${mu}、標準偏差 ${sd} の特徴量で、値 ${x} を**標準化（zスコア）**した値を求めよ（小数第2位まで）。`,
        answer: r2(ans), tolerance: 0.006,
        explanation: `z = (x − 平均) ÷ 標準偏差 = (${x} − ${mu}) ÷ ${sd} = **${r2(ans)}**\n標準化すると平均0・標準偏差1になり、単位の違う特徴量を比べやすくなる。`,
      }
    },
  },
  {
    id: 'minmax',
    title: '正規化（Min-Max）',
    category: '前処理',
    make() {
      const mn = ri(0, 50), mx = mn + ri(50, 200), x = ri(mn, mx)
      const ans = (x - mn) / (mx - mn)
      return {
        genId: this.id, category: this.category,
        question: `最小値 ${mn}、最大値 ${mx} の特徴量で、値 ${x} を**Min-Max正規化**（0〜1）した値を求めよ（小数第3位まで）。`,
        answer: r3(ans), tolerance: 0.0015,
        explanation: `x' = (x − 最小) ÷ (最大 − 最小) = (${x} − ${mn}) ÷ ${mx - mn} = **${r3(ans)}**\n外れ値があると、ほかの値が狭い範囲に押し込まれる弱点がある。`,
      }
    },
  },
  {
    id: 'rmse',
    title: 'MAE・RMSE',
    category: '評価指標',
    make() {
      const n = 4
      const y = Array.from({ length: n }, () => ri(10, 50))
      const p = y.map((v) => v + ri(-6, 6))
      const err = y.map((v, i) => p[i] - v)
      const kind = pick(['MAE', 'RMSE'] as const)
      const ans = kind === 'MAE' ? err.reduce((a, e) => a + Math.abs(e), 0) / n : Math.sqrt(err.reduce((a, e) => a + e * e, 0) / n)
      return {
        genId: this.id, category: this.category,
        question: `実測値 [${y.join(', ')}]、予測値 [${p.join(', ')}] のとき、**${kind}** を求めよ（小数第2位まで）。`,
        answer: r2(ans), tolerance: 0.006,
        explanation: `誤差（予測−実測）= [${err.join(', ')}]\n${kind === 'MAE' ? `MAE = 誤差の絶対値の平均 = ${err.map((e) => Math.abs(e)).join('+')} ÷ ${n}` : `RMSE = √(誤差の2乗の平均) = √((${err.map((e) => (e < 0 ? `(${e})²` : `${e}²`)).join('+')}) ÷ ${n})`} = **${r2(ans)}**\nRMSE は大きな誤差をより重く評価する。`,
      }
    },
  },
  {
    id: 'bayes',
    title: 'ベイズの定理（検査の陽性的中率）',
    category: '確率',
    make() {
      const prev = pick([0.01, 0.02, 0.05, 0.1])
      const sens = pick([0.9, 0.95, 0.99])
      const spec = pick([0.9, 0.95, 0.98])
      const ans = (sens * prev) / (sens * prev + (1 - spec) * (1 - prev))
      return {
        genId: this.id, category: this.category,
        question: `ある不正取引の割合は全体の ${prev * 100}% である。検知モデルは不正の ${sens * 100}% を陽性と判定し（感度）、正常取引の ${spec * 100}% を陰性と判定する（特異度）。陽性と判定された取引が**本当に不正である確率**を求めよ（小数第3位まで）。`,
        answer: r3(ans), tolerance: 0.0015,
        explanation: `P(不正|陽性) = P(陽性|不正)P(不正) ÷ P(陽性)\n= ${sens}×${prev} ÷ (${sens}×${prev} + ${r3(1 - spec)}×${r3(1 - prev)})\n= ${r5(sens * prev)} ÷ ${r5(sens * prev + (1 - spec) * (1 - prev))} = **${r3(ans)}**\n元の割合（事前確率）が小さいと、性能が高くても陽性の多くが誤検知になる。`,
      }
    },
  },
  {
    id: 'expected',
    title: '期待値',
    category: '確率',
    make() {
      const a = ri(1, 9) * 10, b = ri(1, 9) * 10
      const pa = pick([0.1, 0.2, 0.3, 0.4])
      const pb = pick([0.1, 0.2, 0.3])
      const ans = a * pa + b * pb
      return {
        genId: this.id, category: this.category,
        question: `施策Aは確率 ${pa} で ${a}万円、確率 ${pb} で ${b}万円の利益、それ以外は0円となる。利益の**期待値**（万円）を求めよ。`,
        answer: r2(ans), tolerance: 0.006, unit: '万円',
        explanation: `期待値 = Σ(値 × 確率) = ${a}×${pa} + ${b}×${pb} + 0 = **${r2(ans)}万円**`,
      }
    },
  },
  {
    id: 'storage',
    title: 'データ容量の見積もり',
    category: 'データ基盤',
    make() {
      const rows = ri(2, 9) * 1_000_000, bytes = pick([100, 200, 250, 400, 500]), days = pick([30, 90, 365])
      const perDay = ri(1, 5) * 100_000
      const total = (rows + perDay * days) * bytes / 1e9
      return {
        genId: this.id, category: this.category,
        question: `現在 ${rows.toLocaleString()} 行あり、1日 ${perDay.toLocaleString()} 行ずつ増えるテーブルがある。1行 ${bytes} バイトのとき、${days}日後のデータ量は何GBか（1GB = 10⁹バイト、小数第2位まで。索引などは考えない）。`,
        answer: r2(total), tolerance: 0.006, unit: 'GB',
        explanation: `行数 = ${rows.toLocaleString()} + ${perDay.toLocaleString()} × ${days} = ${(rows + perDay * days).toLocaleString()} 行\n容量 = 行数 × ${bytes} バイト = **${r2(total)} GB**`,
      }
    },
  },
  {
    id: 'availability',
    title: '稼働率（直列・並列）',
    category: 'データ基盤',
    make() {
      const a = pick([0.9, 0.95, 0.98, 0.99]), b = pick([0.9, 0.95, 0.98, 0.99])
      const kind = pick(['直列', '並列'] as const)
      const ans = kind === '直列' ? a * b : 1 - (1 - a) * (1 - b)
      return {
        genId: this.id, category: this.category,
        question: `稼働率 ${a} と ${b} の2台の装置を**${kind}**に接続したシステム全体の稼働率を求めよ（小数第4位まで）。`,
        answer: Math.round(ans * 10000) / 10000, tolerance: 0.00015,
        explanation: kind === '直列'
          ? `直列：両方動いて初めて動く → ${a} × ${b} = **${Math.round(ans * 10000) / 10000}**`
          : `並列：どちらかが動けば動く → 1 − (1−${a})(1−${b}) = 1 − ${r3(1 - a)}×${r3(1 - b)} = **${Math.round(ans * 10000) / 10000}**`,
      }
    },
  },
  {
    id: 'entropy',
    title: 'ジニ不純度（決定木）',
    category: '機械学習',
    make() {
      const p = ri(1, 9) * 10, n = 100 - p
      const g = 1 - (p / 100) ** 2 - (n / 100) ** 2
      return {
        genId: this.id, category: this.category,
        question: `ある節点にクラスAが ${p} 件、クラスBが ${n} 件ある。この節点の**ジニ不純度**を求めよ（小数第3位まで）。`,
        answer: r3(g), tolerance: 0.0015,
        explanation: `ジニ不純度 = 1 − Σpᵢ² = 1 − (${p / 100})² − (${n / 100})² = **${r3(g)}**\n1クラスだけなら0（純粋）、半々のとき最大の0.5。決定木は不純度が大きく下がる分割を選ぶ。`,
      }
    },
  },
]

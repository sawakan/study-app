import { Link } from 'react-router-dom'
import { categoryStats, dayKey, useLogs } from '../lib/stats'
import { useApp } from '../state'
import { EXAM_LABEL } from '../types'

function rateColor(r: number) {
  if (r >= 0.8) return 'var(--good)'
  if (r >= 0.6) return 'var(--warn)'
  return 'var(--bad)'
}

export function Stats() {
  const { exam } = useApp()
  const logs = useLogs(exam)
  const stats = categoryStats(logs)
  const total = logs.length
  const correct = logs.filter((l) => l.correct).length

  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (27 - i))
    const k = dayKey(d)
    const ls = logs.filter((l) => dayKey(l.at) === k)
    return { k, n: ls.length, ok: ls.filter((l) => l.correct).length }
  })
  const max = Math.max(1, ...days.map((d) => d.n))
  const weak = stats.filter((s) => s.total >= 3).slice(0, 3)

  return (
    <div className="stack">
      <h2>{EXAM_LABEL[exam]}の記録と弱点</h2>
      <div className="plan-grid card">
        <div>
          <b>{total}</b>
          <span>解答した数</span>
        </div>
        <div>
          <b>{total ? Math.round((correct / total) * 100) : 0}%</b>
          <span>全体の正答率</span>
        </div>
        <div>
          <b>{new Set(logs.map((l) => dayKey(l.at))).size}</b>
          <span>学習した日数</span>
        </div>
      </div>

      {weak.length > 0 && (
        <section className="card">
          <h3>🎯 次にやるべき分野</h3>
          <p className="muted small-text">直近20回の正答率が低い順です。</p>
          <div className="stack">
            {weak.map((w) => (
              <div key={w.category} className="row between">
                <span>
                  {w.category}（{Math.round(w.recentRate * 100)}%）
                </span>
                <Link className="btn small" to={w.category.startsWith('単語') ? '/cards?mode=weak' : `/quiz?cat=${encodeURIComponent(w.category)}`}>
                  練習する
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <h3>分野ごとの正答率</h3>
        {stats.length === 0 && <p className="muted">まだ記録がありません。問題を解くとここに表示されます。</p>}
        <div className="cat-list">
          {[...stats]
            .sort((a, b) => a.category.localeCompare(b.category, 'ja'))
            .map((s) => (
              <div key={s.category} className="cat-row">
                <div className="cat-name">{s.category}</div>
                <div className="cat-bar">
                  <div style={{ width: `${s.recentRate * 100}%`, background: rateColor(s.recentRate) }} />
                </div>
                <div className="cat-num">
                  {Math.round(s.recentRate * 100)}%<small className="muted"> / {s.total}回</small>
                </div>
              </div>
            ))}
        </div>
        <p className="muted small-text">緑：80%以上　黄：60〜79%　赤：60%未満（直近20回）</p>
      </section>

      <section className="card">
        <h3>直近4週間の解答数</h3>
        <div className="heat">
          {days.map((d) => (
            <div
              key={d.k}
              className="heat-cell"
              title={`${d.k}：${d.n}問（正解 ${d.ok}）`}
              style={{ opacity: d.n === 0 ? 0.12 : 0.3 + 0.7 * (d.n / max) }}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

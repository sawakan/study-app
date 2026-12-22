import { Link } from 'react-router-dom'
import { useContent } from '../content'
import { categoryStats, dayKey, daysUntil, practiceLink, streak, todayCount, useLogs, useSrs } from '../lib/stats'
import { useApp } from '../state'
import { EXAM_LABEL } from '../types'

export function Home() {
  const { exam, settings } = useApp()
  const logs = useLogs(exam)
  const allLogs = useLogs()
  const srs = useSrs(exam)
  const { cards, mcqs, passages } = useContent(exam)

  const days = daysUntil(settings.examDate[exam])
  const done = todayCount(logs)
  const goal = settings.dailyGoal[exam]
  const pct = Math.min(100, Math.round((done / Math.max(1, goal)) * 100))
  const now = Date.now()
  const due = srs.filter((s) => s.due <= now).length

  const ids = [...cards.map((c) => c.id), ...mcqs.map((q) => q.id), ...passages.flatMap((p) => p.questions.map((q) => q.id))]
  const srsMap = new Map(srs.map((s) => [s.itemId, s]))
  const seen = ids.filter((id) => srsMap.has(id)).length
  const mastered = ids.filter((id) => (srsMap.get(id)?.interval ?? 0) >= 6).length
  const unseen = ids.length - seen
  // 試験の2週間前までに一巡し、残りは総復習にあてる
  const planDays = Math.max(1, days - 14)
  const newPerDay = days > 0 ? Math.ceil(unseen / planDays) : unseen
  const weak = categoryStats(logs).filter((c) => c.total >= 3)[0]

  // 直近7日の解答数
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const k = dayKey(d)
    return { k, label: '日月火水木金土'[d.getDay()], n: logs.filter((l) => dayKey(l.at) === k).length }
  })
  const maxN = Math.max(goal, ...week.map((w) => w.n))

  return (
    <div className="stack">
      <section className="card hero">
        <div className="row between">
          <div>
            <div className="muted small-text">{EXAM_LABEL[exam]}の試験まで</div>
            <div className="countdown">{days > 0 ? `あと ${days} 日` : days === 0 ? '今日が試験日！' : '試験日を設定してください'}</div>
            <div className="muted small-text">
              {settings.examDate[exam]}（<Link to="/settings">変更</Link>）
            </div>
            {exam === 'pdd' && (
              <div className="muted small-text">
                「2027年秋以降」の開始で、日程は未発表です。<Link to="/exam">試験の内容</Link>
              </div>
            )}
          </div>
          <div className="ring" style={{ ['--p' as string]: `${pct}` }}>
            <div>
              <b>{done}</b>
              <small>/{goal}問</small>
            </div>
          </div>
        </div>
        <div className="row wrap gap">
          <Link className="btn primary" to="/quick">
            ⏱️ 3分だけやる
          </Link>
          <Link className="btn" to="/cards?mode=due">
            🃏 復習カード {due > 0 && <span className="badge">{due}</span>}
          </Link>
          {weak && (
            <Link className="btn" to={practiceLink(weak.category)}>
              🎯 弱点：{weak.category}
            </Link>
          )}
        </div>
      </section>

      <section className="card">
        <h3>学習計画</h3>
        <div className="plan-grid">
          <div>
            <b>{ids.length}</b>
            <span>問題・カードの総数</span>
          </div>
          <div>
            <b>{seen}</b>
            <span>取り組んだ</span>
          </div>
          <div>
            <b>{mastered}</b>
            <span>定着した（6日以上あけても正解）</span>
          </div>
          <div>
            <b>{unseen}</b>
            <span>まだ見ていない</span>
          </div>
        </div>
        <div className="bar">
          <div className="bar-mastered" style={{ width: `${(mastered / Math.max(1, ids.length)) * 100}%` }} />
          <div className="bar-seen" style={{ width: `${((seen - mastered) / Math.max(1, ids.length)) * 100}%` }} />
        </div>
        <p>
          今日の目安：<b>新しい問題 {newPerDay} 問</b> ＋ <b>復習 {due} 件</b>
          {days > 14 && <span className="muted">（試験の2週間前までに一巡し、残りの期間は総復習にあてる計画です）</span>}
        </p>
        {unseen === 0 && <p className="muted">すべての問題に取り組みました。AIで問題を追加するか、間違えた問題を中心に復習しましょう。</p>}
      </section>

      <section className="card">
        <div className="row between">
          <h3>この1週間</h3>
          <span className="muted small-text">🔥 連続 {streak(allLogs)} 日</span>
        </div>
        <div className="week">
          {week.map((w) => (
            <div key={w.k} className="week-col">
              <div className="week-bar-wrap">
                <div className={`week-bar ${w.n >= goal ? 'met' : ''}`} style={{ height: `${(w.n / maxN) * 100}%` }} />
              </div>
              <small>{w.n}</small>
              <small className="muted">{w.label}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>学習メニュー</h3>
        <MenuGrid />
      </section>
    </div>
  )
}

export const MENU_ITEMS = [
  { to: '/cards', icon: '🃏', title: '一問一答カード', desc: '忘れかけた頃にもう一度出ます', exams: ['pdd', 'toeic'] },
  { to: '/quiz', icon: '✏️', title: '4択問題', desc: 'データ・AI：科目A形式／TOEIC：Part5', exams: ['pdd', 'toeic'] },
  { to: '/passage', icon: '📄', title: '科目B（事例問題）', desc: '本番と同じ「組合せ」形式', exams: ['pdd'] },
  { to: '/passage', icon: '📄', title: '長文問題', desc: 'Part7形式', exams: ['toeic'] },
  { to: '/mock', icon: '📝', title: '模擬試験', desc: '本番の問題数と時間で解く', exams: ['pdd'] },
  { to: '/exam', icon: 'ℹ️', title: '試験の内容', desc: 'DA・DM の形式と学習の順番', exams: ['pdd'] },
  { to: '/quick', icon: '⏱️', title: '3分だけモード', desc: '開いてすぐ5問', exams: ['pdd', 'toeic'] },
  { to: '/listening', icon: '🎧', title: 'リスニング', desc: 'Part2・Part3/4・書き取り', exams: ['toeic'] },
  { to: '/listen', icon: '🔊', title: '読み上げモード', desc: '歩きながら耳で覚える', exams: ['pdd', 'toeic'] },
  { to: '/sql', icon: '🗄️', title: 'SQLの練習場', desc: 'ブラウザで本物のSQLを実行', exams: ['pdd'] },
  { to: '/quiz?cat=%E6%AD%A3%E8%A6%8F%E5%8C%96%E3%83%BBER', icon: '🧩', title: '正規化・ER図ドリル', desc: 'データベース設計の頻出テーマ', exams: ['pdd'] },
  { to: '/calc', icon: '🧮', title: '計算ドリル', desc: '評価指標・統計を無限に出題', exams: ['pdd'] },
  { to: '/glossary', icon: '📖', title: '用語集・単語帳', desc: '検索して確認', exams: ['pdd', 'toeic'] },
  { to: '/stats', icon: '📊', title: '弱点の見える化', desc: '分野ごとの正答率', exams: ['pdd', 'toeic'] },
  { to: '/ai', icon: '🤖', title: 'AIで問題を作る', desc: 'テーマを指定して問題を追加', exams: ['pdd', 'toeic'] },
  { to: '/custom', icon: '➕', title: '自分で問題を追加', desc: '作成・読み込み・書き出し', exams: ['pdd', 'toeic'] },
  { to: '/settings', icon: '⚙️', title: '設定', desc: '試験日・通知・AI・データの引っ越し', exams: ['pdd', 'toeic'] },
]

export function MenuGrid() {
  const { exam } = useApp()
  return (
    <div className="menu-grid">
      {MENU_ITEMS.filter((m) => m.exams.includes(exam)).map((m) => (
        <Link key={m.title} to={m.to} className="menu-item">
          <span className="menu-icon">{m.icon}</span>
          <span className="menu-title">{m.title}</span>
          <span className="menu-desc">{m.desc}</span>
        </Link>
      ))}
    </div>
  )
}

export function Menu() {
  return (
    <div className="stack">
      <h2>すべての機能</h2>
      <MenuGrid />
    </div>
  )
}

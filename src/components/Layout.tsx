import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useApp } from '../state'
import { EXAM_LABEL, type Exam } from '../types'
import { streak, todayCount, useLogs } from '../lib/stats'
import { scheduleToday } from '../lib/reminder'
import { db } from '../db'
import { stopSpeaking } from '../lib/tts'

const NAV = [
  { to: '/', label: 'ホーム', icon: '🏠' },
  { to: '/cards', label: 'カード', icon: '🃏' },
  { to: '/quiz', label: '問題', icon: '✏️' },
  { to: '/quick', label: '3分', icon: '⏱️' },
  { to: '/stats', label: '記録', icon: '📊' },
  { to: '/menu', label: 'すべて', icon: '☰' },
]

export function Layout() {
  const { exam, setExam, settings } = useApp()
  const logs = useLogs()
  const loc = useLocation()
  const s = streak(logs)

  // 画面を移ったら読み上げを止める
  useEffect(() => stopSpeaking(), [loc.pathname])

  // アプリを開いている間の通知
  useEffect(
    () =>
      scheduleToday(settings.reminderTime, async () => {
        const all = await db.logs.toArray()
        const left = (['pdd', 'toeic'] as Exam[])
          .map((e) => ({ e, n: settings.dailyGoal[e] - todayCount(all, e) }))
          .filter((x) => x.n > 0)
        if (left.length === 0) return null
        return left.map((x) => `${EXAM_LABEL[x.e]}あと${x.n}問`).join('、') + '。3分だけでもやりましょう。'
      }),
    [settings.reminderTime, settings.dailyGoal],
  )

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">スキマ学習</div>
        <div className="seg" role="tablist" aria-label="試験の切り替え">
          {(['pdd', 'toeic'] as Exam[]).map((e) => (
            <button key={e} role="tab" aria-selected={exam === e} className={exam === e ? 'on' : ''} onClick={() => setExam(e)}>
              {EXAM_LABEL[e]}
            </button>
          ))}
        </div>
        <div className="streak" title="連続学習日数">
          🔥 {s}日
        </div>
      </header>
      <main className="main">
        {/* 試験を切り替えたら画面を作り直す */}
        <div key={exam}>
          <Outlet />
        </div>
      </main>
      <nav className="bottomnav">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>
            <span className="nav-icon">{n.icon}</span>
            <span className="nav-label">{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

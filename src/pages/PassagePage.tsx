import { useEffect, useState } from 'react'
import { McqRunner } from '../components/McqRunner'
import { PASSAGES } from '../content'
import { Md } from '../lib/md'
import { useLogs } from '../lib/stats'
import { useApp } from '../state'
import type { Passage } from '../types'

type Tab = 'DA' | 'DM' | 'practice'
const TAB_LABEL: Record<Tab, string> = { DA: 'DA 本番形式', DM: 'DM 本番形式', practice: '事例練習' }
const TAB_NOTE: Record<Tab, string> = {
  DA: '高度情報技術データ・AI試験の科目B と同じ、空欄の組合せを選ぶ形式です。1問7分ほどで解きます。',
  DM: 'データマネジメント試験の科目B と同じ形式です。1問5分ほどで解きます。',
  practice: '1つの事例に4問ずつ答える練習です。考え方をじっくり身につけたいときに使います。',
}

export function PassagePage() {
  const { exam } = useApp()
  const logs = useLogs(exam)
  const [open, setOpen] = useState<Passage | null>(null)
  const [tab, setTab] = useState<Tab>('DA')

  if (open) return <PassageRun p={open} onExit={() => setOpen(null)} />

  const list = PASSAGES[exam].filter((p) => exam !== 'pdd' || (p.target ?? 'practice') === tab)
  return (
    <div className="stack">
      <h2>{exam === 'pdd' ? '科目B（事例問題）' : '長文問題（Part7）'}</h2>
      {exam === 'pdd' && (
        <div className="seg wide">
          {(Object.keys(TAB_LABEL) as Tab[]).map((t) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {TAB_LABEL[t]}
            </button>
          ))}
        </div>
      )}
      <p className="muted">
        {exam === 'pdd'
          ? TAB_NOTE[tab]
          : 'TOEIC の Part7 は1問1分が目安です。設問を先に読んでから本文を読むと速く解けます。'}
      </p>
      {list.map((p) => {
        const qids = new Set(p.questions.map((q) => q.id))
        const mine = logs.filter((l) => qids.has(l.itemId))
        const lastAt = Math.max(0, ...mine.map((l) => l.at))
        const last = mine.filter((l) => l.at > lastAt - 60 * 60 * 1000)
        return (
          <button key={p.id} className="card list-item" onClick={() => setOpen(p)}>
            <div>
              <b>{p.title}</b>
              <div className="muted small-text">
                {p.field ? `${p.field}・` : `${p.questions.length}問・`}目安 {p.minutes} 分
              </div>
            </div>
            <div className="muted small-text">
              {mine.length > 0 ? `前回 ${last.filter((l) => l.correct).length}/${p.questions.length}` : '未挑戦'}
            </div>
          </button>
        )
      })}
    </div>
  )
}

function PassageRun({ p, onExit }: { p: Passage; onExit: () => void }) {
  const [start] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const [finished, setFinished] = useState<{ correct: number; total: number; sec: number } | null>(null)

  useEffect(() => {
    if (finished) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [finished])

  const elapsed = Math.floor((now - start) / 1000)
  const limit = p.minutes * 60
  const over = elapsed > limit
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="stack">
      <div className="row between sticky-bar">
        <button className="btn ghost small" onClick={onExit}>
          ← 一覧へ
        </button>
        <span className={`timer ${over ? 'over' : ''}`}>
          ⏱ {fmt(finished ? finished.sec : elapsed)} / {fmt(limit)}
        </span>
      </div>
      <div className="passage-layout">
        <article className="card passage-body">
          <h3>{p.title}</h3>
          <Md text={p.body} className={p.exam === 'toeic' ? 'en' : ''} />
        </article>
        <div>
          {finished ? (
            <div className="card center stack">
              <h3>結果</h3>
              <p className="big">
                {finished.correct} / {finished.total} 問正解
              </p>
              <p className="muted">
                かかった時間 {fmt(finished.sec)}（目安 {fmt(limit)}）{finished.sec > limit ? ' — 目安より遅め。設問を先に読むなど工夫してみましょう。' : ' — 時間内に解けました！'}
              </p>
              <button className="btn primary" onClick={onExit}>
                一覧へもどる
              </button>
            </div>
          ) : (
            <McqRunner
              items={p.questions}
              kind="passage"
              speakable={false}
              showSummary={false}
              onFinish={(r) => setFinished({ ...r, sec: Math.floor((Date.now() - start) / 1000) })}
            />
          )}
        </div>
      </div>
    </div>
  )
}

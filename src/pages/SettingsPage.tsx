import { useEffect, useState } from 'react'
import { db, exportAll, importAll } from '../db'
import { MODEL_OPTIONS } from '../lib/aiPrompt'
import { downloadIcs, notifySupported, requestNotify, showNotify } from '../lib/reminder'
import { listVoices, speak, ttsSupported } from '../lib/tts'
import { useApp } from '../state'
import { EXAM_LABEL, type Exam } from '../types'

export function SettingsPage() {
  const { settings, updateSettings } = useApp()
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [perm, setPerm] = useState(notifySupported ? Notification.permission : 'denied')
  const [key, setKey] = useState(settings.apiKey)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!ttsSupported) return
    const load = () => setVoices(listVoices())
    load()
    speechSynthesis.addEventListener('voiceschanged', load)
    return () => speechSynthesis.removeEventListener('voiceschanged', load)
  }, [])

  const en = voices.filter((v) => v.lang.toLowerCase().startsWith('en'))
  const ja = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'))

  async function doExport() {
    const data = await exportAll()
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `sukima-study-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function doImport(file: File, mode: 'merge' | 'replace') {
    try {
      await importAll(JSON.parse(await file.text()), mode)
      setMsg('読み込みました。画面を再読み込みします…')
      setTimeout(() => location.reload(), 800)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '読み込めませんでした')
    }
  }

  async function resetAll() {
    if (!confirm('学習の記録・自作の問題をすべて消します。元に戻せません。よろしいですか？')) return
    await Promise.all([db.srs.clear(), db.logs.clear(), db.custom.clear(), db.kv.delete('mocks')])
    setMsg('学習の記録を消しました')
  }

  return (
    <div className="stack">
      <h2>設定</h2>

      <section className="card stack">
        <h3>試験日と1日の目標</h3>
        {(['pdd', 'toeic'] as Exam[]).map((e) => (
          <div key={e} className="row gap wrap">
            <b className="w-label">{EXAM_LABEL[e]}</b>
            <label>
              試験日
              <input type="date" value={settings.examDate[e]} onChange={(ev) => updateSettings({ examDate: { ...settings.examDate, [e]: ev.target.value } })} />
            </label>
            <label>
              1日の目標（問）
              <input
                type="number"
                min={5}
                max={300}
                value={settings.dailyGoal[e]}
                onChange={(ev) => updateSettings({ dailyGoal: { ...settings.dailyGoal, [e]: Number(ev.target.value) || 10 } })}
              />
            </label>
          </div>
        ))}
        <p className="muted small-text">
          高度情報技術データ・AI試験とデータマネジメント試験は「2027年秋以降」の開始で、日程はまだ発表されていません。2027年10月1日を仮に入れているので、発表されたら変更してください。
        </p>
      </section>

      <section className="card stack">
        <h3>通知</h3>
        <label>
          毎日の学習時刻
          <input type="time" value={settings.reminderTime} onChange={(e) => updateSettings({ reminderTime: e.target.value })} />
        </label>
        <div className="row gap wrap">
          {notifySupported && perm !== 'granted' && (
            <button className="btn small" onClick={async () => setPerm(await requestNotify())}>
              通知を許可する
            </button>
          )}
          {perm === 'granted' && (
            <button className="btn small ghost" onClick={() => showNotify('スキマ学習', '通知のテストです')}>
              テスト通知
            </button>
          )}
          <button className="btn small" onClick={() => downloadIcs(settings.reminderTime)}>
            📅 カレンダーに毎日のリマインダーを登録（.ics）
          </button>
        </div>
        <p className="muted small-text">
          このアプリはサーバーを使わないため、アプリを閉じている間は通知できません。確実に毎日知らせてほしい場合は、.ics ファイルを開いてスマホやパソコンのカレンダーに登録してください。アプリを開いている間は、指定の時刻に目標が未達なら通知します。
        </p>
      </section>

      <section className="card stack">
        <h3>AI（Claude）</h3>
        <p className="small-text">
          APIキーがなくても、各問題の「Claudeに聞く」ボタンで claude.ai に質問を渡せます（今の Claude のプランの範囲で使えます）。
          アプリの中で解説や問題作成を行うには Anthropic の APIキーが必要です。<b>API の利用料は Claude の月額プランとは別</b>にかかります（使った分だけの従量課金）。
        </p>
        <label>
          APIキー
          <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="sk-ant-..." autoComplete="off" />
        </label>
        <div className="row gap">
          <button className="btn small primary" onClick={() => updateSettings({ apiKey: key.trim() }).then(() => setMsg('APIキーを保存しました'))}>
            保存
          </button>
          {settings.apiKey && (
            <button className="btn small ghost" onClick={() => { setKey(''); updateSettings({ apiKey: '' }) }}>
              削除
            </button>
          )}
        </div>
        <label>
          モデル
          <select value={settings.model} onChange={(e) => updateSettings({ model: e.target.value })}>
            {MODEL_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <p className="muted small-text">APIキーはこの端末の中だけに保存され、Anthropic 以外には送られません。データの書き出しファイルにも含まれません。</p>
      </section>

      <section className="card stack">
        <h3>読み上げ</h3>
        <label>
          速さ：{settings.ttsRate.toFixed(1)}倍
          <input type="range" min={0.5} max={1.5} step={0.1} value={settings.ttsRate} onChange={(e) => updateSettings({ ttsRate: Number(e.target.value) })} />
        </label>
        <label>
          英語の声
          <select value={settings.ttsVoiceEn} onChange={(e) => updateSettings({ ttsVoiceEn: e.target.value })}>
            <option value="">自動</option>
            {en.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name}（{v.lang}）
              </option>
            ))}
          </select>
        </label>
        <label>
          日本語の声
          <select value={settings.ttsVoiceJa} onChange={(e) => updateSettings({ ttsVoiceJa: e.target.value })}>
            <option value="">自動</option>
            {ja.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <div className="row gap">
          <button className="btn small ghost" onClick={() => speak('Please submit the report by Friday.', 'en')}>
            🔊 英語を試す
          </button>
          <button className="btn small ghost" onClick={() => speak('データリネージはデータの来歴です。', 'ja')}>
            🔊 日本語を試す
          </button>
        </div>
      </section>

      <section className="card stack">
        <h3>データの引っ越し（スマホ ⇔ パソコン）</h3>
        <p className="small-text">学習の記録はこの端末の中だけに保存されています。別の端末で続きをするときは、書き出したファイルを相手の端末で読み込んでください。</p>
        <div className="row gap wrap">
          <button className="btn small primary" onClick={doExport}>
            ⬇ 書き出す
          </button>
          <label className="btn small">
            ⬆ 読み込む（合わせる）
            <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0], 'merge')} />
          </label>
          <label className="btn small ghost">
            ⬆ 読み込む（置き換える）
            <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0], 'replace')} />
          </label>
        </div>
        <p className="muted small-text">「合わせる」は両方の端末の記録をまとめます。「置き換える」はこの端末の記録を消して、ファイルの内容にします。</p>
      </section>

      <section className="card stack">
        <h3>リセット</h3>
        <button className="btn small danger" onClick={resetAll}>
          学習の記録をすべて消す
        </button>
      </section>
      {msg && <p className="success">{msg}</p>}
    </div>
  )
}

import Dexie, { type EntityTable } from 'dexie'
import type { CustomItem, LogEntry, MockResult, Settings, SrsState } from './types'

interface KV {
  key: string
  value: unknown
}

export const db = new Dexie('sukima-study') as Dexie & {
  srs: EntityTable<SrsState, 'itemId'>
  logs: EntityTable<LogEntry, 'id'>
  custom: EntityTable<CustomItem, 'id'>
  kv: EntityTable<KV, 'key'>
}

db.version(1).stores({
  srs: 'itemId, exam, due',
  logs: '++id, itemId, exam, kind, category, at',
  custom: 'id, type, createdAt',
  kv: 'key',
})

/** 以前の仮の試験日。変更していない人は、新しい仮の日付に置き換える */
const OLD_PDD_DATE = '2027-09-20'

export const DEFAULT_SETTINGS: Settings = {
  examDate: { pdd: '2027-10-01', toeic: '2027-04-18' },
  dailyGoal: { pdd: 30, toeic: 30 },
  reminderTime: '21:00',
  apiKey: '',
  model: 'claude-opus-5-5',
  ttsRate: 1,
  ttsVoiceEn: '',
  ttsVoiceJa: '',
}

export async function loadSettings(): Promise<Settings> {
  const row = await db.kv.get('settings')
  const saved = (row?.value ?? {}) as Partial<Settings>
  if (saved.examDate?.pdd === OLD_PDD_DATE) saved.examDate = { ...saved.examDate, pdd: DEFAULT_SETTINGS.examDate.pdd }
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    examDate: { ...DEFAULT_SETTINGS.examDate, ...saved.examDate },
    dailyGoal: { ...DEFAULT_SETTINGS.dailyGoal, ...saved.dailyGoal },
  }
}

export async function saveSettings(s: Settings) {
  await db.kv.put({ key: 'settings', value: s })
}

export async function loadMocks(): Promise<MockResult[]> {
  return ((await db.kv.get('mocks'))?.value ?? []) as MockResult[]
}

export async function addMock(r: MockResult) {
  await db.kv.put({ key: 'mocks', value: [...(await loadMocks()), r] })
}

/** 全データの書き出し（機器間の引っ越し用）。APIキーは含めない */
export async function exportAll() {
  const settings = await loadSettings()
  return {
    app: 'sukima-study',
    version: 1,
    exportedAt: new Date().toISOString(),
    srs: await db.srs.toArray(),
    logs: await db.logs.toArray(),
    custom: await db.custom.toArray(),
    settings: { ...settings, apiKey: '' },
    mocks: await loadMocks(),
  }
}

export async function importAll(data: Awaited<ReturnType<typeof exportAll>>, mode: 'merge' | 'replace') {
  if (data?.app !== 'sukima-study') throw new Error('このアプリの書き出しファイルではありません')
  await db.transaction('rw', db.srs, db.logs, db.custom, db.kv, async () => {
    if (mode === 'replace') {
      await Promise.all([db.srs.clear(), db.logs.clear(), db.custom.clear(), db.kv.delete('mocks')])
    }
    // 復習状態は「より進んでいる方」を残す
    for (const s of data.srs) {
      const cur = await db.srs.get(s.itemId)
      if (!cur || cur.reps < s.reps || (cur.reps === s.reps && cur.due < s.due)) await db.srs.put(s)
    }
    const existing = new Set((await db.logs.toArray()).map((l) => `${l.itemId}|${l.at}`))
    const logs = data.logs.filter((l) => !existing.has(`${l.itemId}|${l.at}`)).map(({ id: _id, ...rest }) => rest)
    await db.logs.bulkAdd(logs)
    await db.custom.bulkPut(data.custom)
    const mine = await loadMocks()
    // 以前の版で書き出したファイルには mocks がない
    const added = (data.mocks ?? []).filter((m) => !mine.some((x) => x.at === m.at))
    await db.kv.put({ key: 'mocks', value: [...mine, ...added].sort((a, b) => a.at - b.at) })
    const cur = await loadSettings()
    await saveSettings({ ...cur, ...data.settings, apiKey: cur.apiKey })
  })
}

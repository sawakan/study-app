import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './db'
import { configureTts } from './lib/tts'
import type { Exam, Settings } from './types'

interface AppState {
  exam: Exam
  setExam: (e: Exam) => void
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => Promise<void>
  ready: boolean
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [exam, setExamState] = useState<Exam>(() => (localStorage.getItem('exam') as Exam) || 'pdd')
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    loadSettings().then((s) => {
      setSettings(s)
      setReady(true)
    })
  }, [])

  useEffect(() => {
    configureTts({ rate: settings.ttsRate, voiceEn: settings.ttsVoiceEn, voiceJa: settings.ttsVoiceJa })
  }, [settings.ttsRate, settings.ttsVoiceEn, settings.ttsVoiceJa])

  const setExam = useCallback((e: Exam) => {
    localStorage.setItem('exam', e)
    setExamState(e)
  }, [])

  const updateSettings = useCallback(async (patch: Partial<Settings>) => {
    const next = { ...(await loadSettings()), ...patch }
    await saveSettings(next)
    setSettings(next)
  }, [])

  return <Ctx.Provider value={{ exam, setExam, settings, updateSettings, ready }}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('AppProvider がありません')
  return v
}

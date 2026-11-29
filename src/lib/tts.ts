// Web Speech API による読み上げ
export type Lang = 'en' | 'ja'

let rate = 1
let voiceEn = ''
let voiceJa = ''

export function configureTts(opts: { rate: number; voiceEn: string; voiceJa: string }) {
  rate = opts.rate
  voiceEn = opts.voiceEn
  voiceJa = opts.voiceJa
}

export const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

export function listVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported) return []
  return speechSynthesis.getVoices()
}

function pickVoice(lang: Lang, variant = 0): SpeechSynthesisVoice | undefined {
  const voices = listVoices()
  const wanted = lang === 'en' ? voiceEn : voiceJa
  if (wanted && variant === 0) {
    const v = voices.find((x) => x.name === wanted)
    if (v) return v
  }
  const prefix = lang === 'en' ? 'en' : 'ja'
  const cands = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix))
  // 英語は米国の声を優先
  if (lang === 'en') cands.sort((a, b) => Number(b.lang === 'en-US') - Number(a.lang === 'en-US'))
  if (cands.length === 0) return undefined
  return cands[variant % cands.length]
}

let generation = 0

/** 読み上げを止める。続きの読み上げ（同じ gen を渡したもの）も行わない */
export function stopSpeaking() {
  generation++
  if (ttsSupported) speechSynthesis.cancel()
}

/** 連続した読み上げを始めるときに取得し、speak の gen に渡す */
export const currentGen = () => generation

/** 読み上げが終わるまで待つ。variant を変えると別の声（会話の話し手の区別用） */
export function speak(text: string, lang: Lang, opts: { variant?: number; rate?: number; gen?: number } = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!ttsSupported || !text.trim()) return resolve()
    if (opts.gen !== undefined && opts.gen !== generation) return resolve()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'en' ? 'en-US' : 'ja-JP'
    const v = pickVoice(lang, opts.variant ?? 0)
    if (v) u.voice = v
    u.rate = opts.rate ?? rate
    if ((opts.variant ?? 0) % 2 === 1 && !v) u.pitch = 1.3
    u.onend = () => resolve()
    u.onerror = () => resolve()
    speechSynthesis.speak(u)
  })
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

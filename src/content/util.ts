/** 文字列から短い固定IDを作る（データを並べ替えても学習記録がずれないように） */
export function hashId(s: string): string {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(36)
}

import initSqlJs, { type Database, type QueryExecResult } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { SCHEMA_SQL } from '../content/pdd/sql'

let sqlPromise: ReturnType<typeof initSqlJs> | null = null

export async function freshDb(): Promise<Database> {
  sqlPromise ??= initSqlJs({ locateFile: () => wasmUrl })
  const SQL = await sqlPromise
  const db = new SQL.Database()
  db.run(SCHEMA_SQL)
  return db
}

export interface RunResult {
  results: QueryExecResult[]
  error?: string
}

export function run(db: Database, sql: string): RunResult {
  try {
    return { results: db.exec(sql) }
  } catch (e) {
    return { results: [], error: e instanceof Error ? e.message : String(e) }
  }
}

function norm(v: unknown) {
  if (typeof v === 'number') return Math.round(v * 1000) / 1000
  return v
}

/** 結果の行が一致するか（列名は問わない） */
export function sameResult(a: QueryExecResult | undefined, b: QueryExecResult | undefined, ordered: boolean): boolean {
  if (!a || !b) return !a && !b
  if (a.columns.length !== b.columns.length) return false
  const rowsA = a.values.map((r) => JSON.stringify(r.map(norm)))
  const rowsB = b.values.map((r) => JSON.stringify(r.map(norm)))
  if (rowsA.length !== rowsB.length) return false
  if (ordered) return rowsA.every((r, i) => r === rowsB[i])
  const sa = [...rowsA].sort(), sb = [...rowsB].sort()
  return sa.every((r, i) => r === sb[i])
}

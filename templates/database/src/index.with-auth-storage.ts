import { Database } from 'bun:sqlite'
import { drizzle } from 'drizzle-orm/bun-sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { databasePath, packageRoot } from './database-path'
import * as schema from './schema'

mkdirSync(path.dirname(databasePath), { recursive: true })

const sqlite = new Database(databasePath, { create: true })
sqlite.exec('PRAGMA journal_mode = WAL')
sqlite.exec('PRAGMA foreign_keys = ON')

// The starter migration only creates what is missing, so it is safe on every start.
sqlite.exec(
  readFileSync(path.join(packageRoot, 'drizzle/0000_auth_storage.sql'), 'utf8').replaceAll(
    '--> statement-breakpoint',
    '',
  ),
)

export const db = drizzle({ client: sqlite, schema })

export * from './schema'

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createDiskStorage } from './adapters/disk'
import { createCloudStorage, type CloudStorageEnv } from './config'
import type { ObjectStorage } from './port'

export interface StorageEnv extends CloudStorageEnv {
  STORAGE_DISK_PATH?: string
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

// Storage for Bun. `STORAGE_DRIVER` selects the provider: `disk` (default),
// `s3` or `gcs`. A Worker imports `@app/storage/cloudflare` instead.
export function createStorage(
  env: StorageEnv & Record<string, string | undefined> = process.env,
): ObjectStorage {
  const driver = env.STORAGE_DRIVER || 'disk'
  if (driver === 'disk') {
    return createDiskStorage(path.resolve(repoRoot, env.STORAGE_DISK_PATH || 'packages/storage/data'))
  }
  return createCloudStorage(driver, env)
}

export * from './port'

import type { R2Bucket } from '@cloudflare/workers-types'
import { createR2Storage } from './adapters/r2'
import { createCloudStorage, type CloudStorageEnv } from './config'
import { StorageError, type ObjectStorage } from './port'

export interface WorkerStorageEnv extends CloudStorageEnv {
  BUCKET?: R2Bucket
}

// Storage for a Worker. `STORAGE_DRIVER` selects the provider: `r2` (default,
// the `BUCKET` binding), `s3` or `gcs`.
export function createStorage(env: WorkerStorageEnv): ObjectStorage {
  const driver = env.STORAGE_DRIVER || 'r2'
  if (driver !== 'r2') return createCloudStorage(driver, env)
  if (!env.BUCKET) throw new StorageError('The BUCKET binding is required when STORAGE_DRIVER is r2')

  return createR2Storage(env.BUCKET)
}

export * from './port'

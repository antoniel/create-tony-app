import { createGcsStorage } from './adapters/gcs'
import { createS3Storage } from './adapters/s3'
import { StorageError, type ObjectStorage } from './port'

// The settings of the providers that work on every runtime. To add a provider:
// write `adapters/<name>.ts`, add its settings and its `case` here, and add it
// to `storage.test.ts` so the contract test covers it.
export interface CloudStorageEnv {
  STORAGE_DRIVER?: string
  S3_BUCKET?: string
  S3_REGION?: string
  S3_ENDPOINT?: string
  S3_ACCESS_KEY_ID?: string
  S3_SECRET_ACCESS_KEY?: string
  GCS_BUCKET?: string
  GCS_ACCESS_KEY_ID?: string
  GCS_SECRET_ACCESS_KEY?: string
}

export function createCloudStorage(driver: string, env: CloudStorageEnv): ObjectStorage {
  switch (driver) {
    case 's3':
      return createS3Storage({
        bucket: required(env, 'S3_BUCKET'),
        accessKeyId: required(env, 'S3_ACCESS_KEY_ID'),
        secretAccessKey: required(env, 'S3_SECRET_ACCESS_KEY'),
        region: env.S3_REGION || undefined,
        endpoint: env.S3_ENDPOINT || undefined,
      })
    case 'gcs':
      return createGcsStorage({
        bucket: required(env, 'GCS_BUCKET'),
        accessKeyId: required(env, 'GCS_ACCESS_KEY_ID'),
        secretAccessKey: required(env, 'GCS_SECRET_ACCESS_KEY'),
      })
    default:
      throw new StorageError(`Unknown STORAGE_DRIVER: ${JSON.stringify(driver)}`)
  }
}

function required(env: CloudStorageEnv, name: Exclude<keyof CloudStorageEnv, 'STORAGE_DRIVER'>) {
  const value = env[name]
  if (!value) {
    throw new StorageError(`${name} is required when STORAGE_DRIVER is ${env.STORAGE_DRIVER}`)
  }
  return value
}

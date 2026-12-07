import type { ObjectStorage } from '../port'
import { createS3Storage } from './s3'

export interface GcsStorageConfig {
  bucket: string
  // An HMAC key of a service account: Cloud Storage > Settings > Interoperability.
  accessKeyId: string
  secretAccessKey: string
}

// Google Cloud Storage through its XML API, which accepts the S3 protocol and
// Signature V4 with HMAC keys. The location in the signature can be any value.
export function createGcsStorage(config: GcsStorageConfig): ObjectStorage {
  return createS3Storage({ ...config, region: 'auto', endpoint: 'https://storage.googleapis.com' })
}

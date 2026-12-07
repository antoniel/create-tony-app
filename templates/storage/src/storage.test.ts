import { mkdtemp } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import type { R2Bucket } from '@cloudflare/workers-types'
import { Miniflare } from 'miniflare'
import { createDiskStorage } from './adapters/disk'
import { createGcsStorage } from './adapters/gcs'
import { createR2Storage } from './adapters/r2'
import { createS3Storage } from './adapters/s3'
import { describeStorageContract } from './contract'

// Disk and R2 always run; R2 runs in Miniflare, the local Workers runtime.
// The other adapters run when the test can reach them:
//
// - S3: point the test at a bucket. With Docker, MinIO is a local S3:
//     docker run --rm -p 9000:9000 minio/minio server /data
//     TEST_S3_ENDPOINT=http://localhost:9000 TEST_S3_BUCKET=test \
//     TEST_S3_ACCESS_KEY_ID=minioadmin TEST_S3_SECRET_ACCESS_KEY=minioadmin bun test
//   (create the bucket first; unset TEST_S3_ENDPOINT for AWS S3)
// - GCS: TEST_GCS_BUCKET, TEST_GCS_ACCESS_KEY_ID and TEST_GCS_SECRET_ACCESS_KEY.
const env = process.env

describeStorageContract(
  'disk',
  async () => createDiskStorage(await mkdtemp(path.join(os.tmpdir(), 'storage-'))),
  { signedUrls: false },
)

describeStorageContract(
  'r2',
  async () => {
    const worker = new Miniflare({
      modules: true,
      script: 'export default { fetch: () => new Response(null, { status: 404 }) }',
      r2Buckets: ['BUCKET'],
    })
    const bucket = await worker.getR2Bucket('BUCKET')
    // Miniflare cannot pass a body stream from its runtime to Bun, so `get`
    // reads the bytes there and makes the stream here.
    const readable = {
      put: bucket.put.bind(bucket),
      head: bucket.head.bind(bucket),
      delete: bucket.delete.bind(bucket),
      list: bucket.list.bind(bucket),
      async get(key: string) {
        const object = await bucket.get(key)
        if (!object) return null
        const { size, etag, uploaded, httpMetadata, customMetadata } = object
        const body = new Response(await object.arrayBuffer()).body
        return { key, size, etag, uploaded, httpMetadata, customMetadata, body }
      },
    }
    // SAFETY: these are the members of the R2 binding that the adapter calls.
    return createR2Storage(readable as typeof readable & R2Bucket)
  },
  { signedUrls: false },
)

if (env.TEST_S3_BUCKET && env.TEST_S3_ACCESS_KEY_ID && env.TEST_S3_SECRET_ACCESS_KEY) {
  const config = {
    bucket: env.TEST_S3_BUCKET,
    accessKeyId: env.TEST_S3_ACCESS_KEY_ID,
    secretAccessKey: env.TEST_S3_SECRET_ACCESS_KEY,
    region: env.TEST_S3_REGION || undefined,
    endpoint: env.TEST_S3_ENDPOINT || undefined,
  }
  describeStorageContract('s3', () => createS3Storage(config), { signedUrls: true })
}

if (env.TEST_GCS_BUCKET && env.TEST_GCS_ACCESS_KEY_ID && env.TEST_GCS_SECRET_ACCESS_KEY) {
  const config = {
    bucket: env.TEST_GCS_BUCKET,
    accessKeyId: env.TEST_GCS_ACCESS_KEY_ID,
    secretAccessKey: env.TEST_GCS_SECRET_ACCESS_KEY,
  }
  describeStorageContract('gcs', () => createGcsStorage(config), { signedUrls: true })
}

import type { R2Bucket, R2Object, R2ObjectBody } from '@cloudflare/workers-types'
import {
  assertKey,
  assertMetadata,
  listLimit,
  type ObjectInfo,
  type ObjectStorage,
  type ObjectSummary,
} from '../port'

// Cloudflare R2 through a Worker binding. A binding cannot sign URLs; use the
// S3 adapter with R2 API credentials when the app needs them.
export function createR2Storage(bucket: R2Bucket): ObjectStorage {
  return {
    async put(key, body, options = {}) {
      assertKey(key)
      await bucket.put(key, body instanceof Blob ? await body.arrayBuffer() : body, {
        httpMetadata: { contentType: options.contentType },
        customMetadata: assertMetadata(options.metadata),
      })
    },

    async get(key) {
      assertKey(key)
      const object = await bucket.get(key)
      if (!object) return null

      // SAFETY: the Workers runtime stream is also the standard ReadableStream of bytes.
      const body = object.body as R2ObjectBody['body'] & ReadableStream<Uint8Array>
      return { ...toInfo(object), body }
    },

    async head(key) {
      assertKey(key)
      const object = await bucket.head(key)
      return object ? toInfo(object) : null
    },

    async delete(key) {
      assertKey(key)
      await bucket.delete(key)
    },

    async list(options = {}) {
      const page = await bucket.list({
        prefix: options.prefix,
        cursor: options.cursor,
        limit: listLimit(options.limit),
      })

      return {
        objects: page.objects.map(toSummary),
        cursor: page.truncated ? page.cursor : undefined,
      }
    },

    async signedUrl(key) {
      assertKey(key)
      return null
    },
  }
}

function toInfo(object: R2Object): ObjectInfo {
  return {
    ...toSummary(object),
    contentType: object.httpMetadata?.contentType,
    metadata: object.customMetadata ?? {},
  }
}

function toSummary(object: R2Object): ObjectSummary {
  return { key: object.key, size: object.size, etag: object.etag, lastModified: object.uploaded }
}

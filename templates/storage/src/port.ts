// The port. Application code depends on this file only; each adapter in
// `./adapters` implements `ObjectStorage` for one provider.

export type StorageBody = Blob | ArrayBuffer | Uint8Array<ArrayBuffer> | string

export interface PutOptions {
  contentType?: string
  // Keys: lowercase letters, digits and `-`. Values: any text.
  metadata?: Record<string, string>
}

export interface ObjectSummary {
  key: string
  size: number
  etag?: string
  lastModified: Date
}

export interface ObjectInfo extends ObjectSummary {
  contentType?: string
  metadata: Record<string, string>
}

export interface ObjectContent extends ObjectInfo {
  body: ReadableStream<Uint8Array>
}

export interface ListOptions {
  prefix?: string
  // The `cursor` of the previous page.
  cursor?: string
  // 1 to 1000. Default: 1000.
  limit?: number
}

export interface ListPage {
  // Sorted by key.
  objects: ObjectSummary[]
  // Present when more objects follow.
  cursor?: string
}

export interface SignedUrlOptions {
  method: 'GET' | 'PUT'
  // Seconds. Providers accept up to 604800 (7 days).
  expiresIn: number
  // PUT only. The upload must send the same `Content-Type` header.
  contentType?: string
}

export interface ObjectStorage {
  // Creates the object or replaces it.
  put(key: string, body: StorageBody, options?: PutOptions): Promise<void>
  // `null` when the object does not exist.
  get(key: string): Promise<ObjectContent | null>
  // Metadata without the body. `null` when the object does not exist.
  head(key: string): Promise<ObjectInfo | null>
  // Does nothing when the object does not exist.
  delete(key: string): Promise<void>
  list(options?: ListOptions): Promise<ListPage>
  // A URL that lets a client download or upload the object without the API.
  // `null` when the provider cannot sign URLs (disk, R2 binding).
  signedUrl(key: string, options: SignedUrlOptions): Promise<string | null>
}

export const MAX_LIST_LIMIT = 1000

const MAX_KEY_BYTES = 1024
const METADATA_KEY = /^[a-z0-9-]+$/

// Keys are `/`-separated paths such as `files/2026/report.pdf`. All adapters
// apply the same rules, so a key that works on disk works on every provider.
export function assertKey(key: string) {
  const segments = key.split('/')
  const invalid =
    key.length === 0 ||
    new TextEncoder().encode(key).length > MAX_KEY_BYTES ||
    // eslint-disable-next-line no-control-regex
    /[\u0000-\u001f\u007f\\]/.test(key) ||
    segments.some((segment) => segment === '' || segment === '.' || segment === '..')

  if (invalid) {
    throw new StorageError(`Invalid storage key: ${JSON.stringify(key)}`)
  }
}

export function assertMetadata(metadata: Record<string, string> = {}) {
  for (const name of Object.keys(metadata)) {
    if (!METADATA_KEY.test(name)) {
      throw new StorageError(`Invalid metadata key: ${JSON.stringify(name)}`)
    }
  }
  return metadata
}

export function listLimit(limit = MAX_LIST_LIMIT) {
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIST_LIMIT) {
    throw new StorageError(`List limit must be an integer from 1 to ${MAX_LIST_LIMIT}`)
  }
  return limit
}

export class StorageError extends Error {
  override name = 'StorageError'
}

import { AwsClient } from 'aws4fetch'
import {
  assertKey,
  assertMetadata,
  listLimit,
  StorageError,
  type ListPage,
  type ObjectInfo,
  type ObjectStorage,
} from '../port'

export interface S3StorageConfig {
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  // Default: `us-east-1`. Cloudflare R2 and Google Cloud Storage use `auto`.
  region?: string
  // The URL of an S3-compatible service (R2, MinIO, and others). Requests then
  // use `<endpoint>/<bucket>/<key>`. Without it, requests go to AWS S3.
  endpoint?: string
}

// AWS S3 and every service with the same API. It uses `fetch` and Web Crypto
// only (through aws4fetch), so it runs on Bun and on Workers.
export function createS3Storage(config: S3StorageConfig): ObjectStorage {
  const region = config.region ?? 'us-east-1'
  const client = new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    service: 's3',
    region,
  })
  const bucketUrl = config.endpoint
    ? `${config.endpoint.replace(/\/+$/, '')}/${config.bucket}`
    : `https://${config.bucket}.s3.${region}.amazonaws.com`
  const objectUrl = (key: string) => `${bucketUrl}/${encodeKey(key)}`

  async function send(url: string, init: RequestInit, missingIsValid = false) {
    const response = await client.fetch(url, init)
    if (response.ok || (missingIsValid && response.status === 404)) return response

    const detail = (await response.text()).slice(0, 300)
    throw new StorageError(`Storage ${init.method} failed with ${response.status}: ${detail}`)
  }

  return {
    async put(key, body, options = {}) {
      assertKey(key)
      const headers = new Headers()
      if (options.contentType) headers.set('content-type', options.contentType)
      for (const [name, value] of Object.entries(assertMetadata(options.metadata))) {
        // Headers carry ASCII only, so values are percent-encoded.
        headers.set(`x-amz-meta-${name}`, encodeURIComponent(value))
      }
      const response = await send(objectUrl(key), { method: 'PUT', headers, body })
      await response.body?.cancel()
    },

    async get(key) {
      assertKey(key)
      const response = await send(objectUrl(key), { method: 'GET' }, true)
      if (!response.ok || !response.body) {
        await response.body?.cancel()
        return null
      }

      return { ...toInfo(key, response.headers), body: response.body }
    },

    async head(key) {
      assertKey(key)
      const response = await send(objectUrl(key), { method: 'HEAD' }, true)
      return response.ok ? toInfo(key, response.headers) : null
    },

    async delete(key) {
      assertKey(key)
      const response = await send(objectUrl(key), { method: 'DELETE' }, true)
      await response.body?.cancel()
    },

    async list(options = {}) {
      const query = new URLSearchParams({
        'list-type': '2',
        'max-keys': String(listLimit(options.limit)),
      })
      if (options.prefix) query.set('prefix', options.prefix)
      if (options.cursor) query.set('continuation-token', options.cursor)
      const response = await send(`${bucketUrl}?${query}`, { method: 'GET' })

      return parseListPage(await response.text())
    },

    async signedUrl(key, options) {
      assertKey(key)
      const url = new URL(objectUrl(key))
      url.searchParams.set('X-Amz-Expires', String(options.expiresIn))
      const headers = new Headers()
      if (options.method === 'PUT' && options.contentType) {
        headers.set('content-type', options.contentType)
      }
      const signed = await client.sign(url.toString(), {
        method: options.method,
        headers,
        aws: { signQuery: true, allHeaders: true },
      })

      return signed.url
    },
  }
}

function toInfo(key: string, headers: Headers): ObjectInfo {
  const metadata: Record<string, string> = {}
  for (const [name, value] of headers) {
    const match = /^x-(?:amz|goog)-meta-(.+)$/.exec(name)
    if (match?.[1]) metadata[match[1]] = decodeValue(value)
  }

  return {
    key,
    size: Number(headers.get('content-length') ?? 0),
    etag: unquote(headers.get('etag') ?? '') || undefined,
    lastModified: new Date(headers.get('last-modified') ?? 0),
    contentType: headers.get('content-type') ?? undefined,
    metadata,
  }
}

function parseListPage(xml: string): ListPage {
  const objects = [...xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)].map(([, item = '']) => ({
    key: element(item, 'Key'),
    size: Number(element(item, 'Size')),
    etag: unquote(element(item, 'ETag')) || undefined,
    lastModified: new Date(element(item, 'LastModified')),
  }))
  const cursor = element(xml, 'NextContinuationToken')

  return { objects, cursor: element(xml, 'IsTruncated') === 'true' && cursor ? cursor : undefined }
}

const XML_ENTITIES = new Map([
  ['amp', '&'],
  ['lt', '<'],
  ['gt', '>'],
  ['quot', '"'],
  ['apos', "'"],
])

function element(xml: string, name: string) {
  const text = new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(xml)?.[1] ?? ''
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code.startsWith('#x')) return String.fromCodePoint(Number.parseInt(code.slice(2), 16))
    if (code.startsWith('#')) return String.fromCodePoint(Number.parseInt(code.slice(1), 10))
    return XML_ENTITIES.get(code.toLowerCase()) ?? entity
  })
}

function unquote(etag: string) {
  return etag.replace(/^"|"$/g, '')
}

function decodeValue(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    // Written by another tool, without the encoding.
    return value
  }
}

// Each path segment is encoded for RFC 3986, which is what Signature V4 signs.
function encodeKey(key: string) {
  return key
    .split('/')
    .map((segment) =>
      encodeURIComponent(segment).replace(
        /[!'()*]/g,
        (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
      ),
    )
    .join('/')
}

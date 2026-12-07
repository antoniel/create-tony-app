import { createHash, randomUUID } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { mkdir, readFile, readdir, rename, rm, rmdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import {
  assertKey,
  assertMetadata,
  listLimit,
  StorageError,
  type ObjectInfo,
  type ObjectStorage,
  type StorageBody,
} from '../port'

interface StoredMetadata {
  contentType?: string
  etag: string
  metadata: Record<string, string>
}

// Local development storage. `objects/<key>` holds the bytes and `meta/<key>`
// holds the content type and metadata. One difference from the cloud
// providers: a key cannot also be the folder of another key (`a` and `a/b`).
export function createDiskStorage(root: string): ObjectStorage {
  const objectsRoot = path.join(root, 'objects')
  const metaRoot = path.join(root, 'meta')
  const objectPath = (key: string) => path.join(objectsRoot, ...key.split('/'))
  const metaPath = (key: string) => path.join(metaRoot, ...key.split('/'))

  async function writeAtomic(target: string, data: Uint8Array | string) {
    const temporary = path.join(root, 'tmp', randomUUID())
    await mkdir(path.dirname(temporary), { recursive: true })
    await writeFile(temporary, data)
    try {
      await mkdir(path.dirname(target), { recursive: true })
      await rename(temporary, target)
    } catch (cause) {
      await rm(temporary, { force: true })
      throw new StorageError(
        `Could not write ${target}. On disk, a key cannot also be the folder of another key.`,
        { cause },
      )
    }
  }

  async function head(key: string): Promise<ObjectInfo | null> {
    assertKey(key)
    const file = await stat(objectPath(key)).catch(() => null)
    if (!file?.isFile()) return null

    const stored = await readFile(metaPath(key), 'utf8').then(parseMetadata, () => null)
    return {
      key,
      size: file.size,
      etag: stored?.etag,
      lastModified: file.mtime,
      contentType: stored?.contentType,
      metadata: stored?.metadata ?? {},
    }
  }

  return {
    async put(key, body, options = {}) {
      assertKey(key)
      const bytes = await toBytes(body)
      const stored: StoredMetadata = {
        contentType: options.contentType,
        etag: createHash('md5').update(bytes).digest('hex'),
        metadata: assertMetadata(options.metadata),
      }
      await writeAtomic(objectPath(key), bytes)
      await writeAtomic(metaPath(key), JSON.stringify(stored))
    },

    async get(key) {
      const info = await head(key)
      if (!info) return null

      return { ...info, body: toWebStream(createReadStream(objectPath(key))) }
    },

    head,

    async delete(key) {
      assertKey(key)
      await remove(objectsRoot, objectPath(key))
      await remove(metaRoot, metaPath(key))
    },

    async list(options = {}) {
      const limit = listLimit(options.limit)
      const prefix = options.prefix ?? ''
      const entries = await readdir(objectsRoot, { recursive: true, withFileTypes: true }).catch(
        () => [],
      )
      const keys = entries
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path.relative(objectsRoot, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'),
        )
        .filter((key) => key.startsWith(prefix) && (!options.cursor || key > options.cursor))
        // oxlint-disable-next-line unicorn/no-array-sort -- `toSorted` needs ES2023; the array is new.
        .sort()
      const page = keys.slice(0, limit)
      const objects = await Promise.all(
        page.map(async (key) => {
          const file = await stat(objectPath(key))
          return { key, size: file.size, lastModified: file.mtime }
        }),
      )

      return { objects, cursor: keys.length > limit ? page.at(-1) : undefined }
    },

    async signedUrl(key) {
      assertKey(key)
      return null
    },
  }
}

async function remove(base: string, file: string) {
  await rm(file, { force: true })
  await removeEmptyFolders(base, path.dirname(file))
}

// Empty folders would block a later key with the same name.
async function removeEmptyFolders(base: string, folder: string) {
  if (folder === base) return
  const removed = await rmdir(folder).then(
    () => true,
    () => false,
  )
  if (removed) await removeEmptyFolders(base, path.dirname(folder))
}

async function toBytes(body: StorageBody) {
  if (body instanceof Blob) return new Uint8Array(await body.arrayBuffer())
  if (body instanceof ArrayBuffer) return new Uint8Array(body)
  return body
}

function parseMetadata(text: string): StoredMetadata {
  return JSON.parse(text)
}

function toWebStream(stream: Readable): ReadableStream<Uint8Array> {
  // SAFETY: a file read stream yields Buffer chunks, and Buffer extends Uint8Array.
  return Readable.toWeb(stream) as ReturnType<typeof Readable.toWeb> & ReadableStream<Uint8Array>
}

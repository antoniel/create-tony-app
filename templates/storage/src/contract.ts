import { describe, expect, test } from 'bun:test'
import { StorageError, type ObjectStorage } from './port'

// The behavior that every adapter must have. `storage.test.ts` runs it for
// each adapter; run it for a new adapter before the app uses it.
export function describeStorageContract(
  name: string,
  createStorage: () => ObjectStorage | Promise<ObjectStorage>,
  capabilities: { signedUrls: boolean },
) {
  describe(`${name} storage`, () => {
    // Each run uses its own prefix, so a shared bucket is safe.
    const prefix = `contract-${crypto.randomUUID()}`
    const key = (file: string) => `${prefix}/${file}`
    let cached: Promise<ObjectStorage> | undefined
    const open = () => (cached ??= Promise.resolve(createStorage()))

    test('put then get returns the bytes, the content type and the metadata', async () => {
      const storage = await open()
      const before = Date.now()
      await storage.put(key('report.txt'), 'conteúdo', {
        contentType: 'text/plain',
        metadata: { name: 'relatório final.txt', 'owner-id': '42' },
      })

      const object = await storage.get(key('report.txt'))
      expect(object).not.toBeNull()
      expect(await new Response(object?.body).text()).toBe('conteúdo')
      expect(object?.key).toBe(key('report.txt'))
      expect(object?.size).toBe(new TextEncoder().encode('conteúdo').length)
      expect(object?.contentType).toStartWith('text/plain')
      expect(object?.metadata).toEqual({ name: 'relatório final.txt', 'owner-id': '42' })
      expect(Math.abs((object?.lastModified.getTime() ?? 0) - before)).toBeLessThan(120_000)
    })

    test('put accepts a Blob, an ArrayBuffer, a Uint8Array and a string', async () => {
      const storage = await open()
      const bytes = new Uint8Array([0, 1, 2, 253, 254, 255])
      const bodies = {
        blob: new Blob([bytes]),
        buffer: bytes.buffer.slice(0),
        bytes,
      }
      const stored = await Promise.all(
        Object.entries(bodies).map(async ([kind, body]) => {
          await storage.put(key(`body/${kind}`), body)
          const object = await storage.get(key(`body/${kind}`))
          return new Uint8Array(await new Response(object?.body).arrayBuffer())
        }),
      )
      expect(stored).toEqual([bytes, bytes, bytes])
    })

    test('put replaces an object', async () => {
      const storage = await open()
      await storage.put(key('replace'), 'first', { metadata: { version: '1' } })
      await storage.put(key('replace'), 'second!')

      const object = await storage.get(key('replace'))
      expect(await new Response(object?.body).text()).toBe('second!')
      expect(object?.metadata).toEqual({})
    })

    test('head returns the metadata without the body', async () => {
      const storage = await open()
      await storage.put(key('head.bin'), new Uint8Array(10), {
        contentType: 'application/pdf',
        metadata: { name: 'a.pdf' },
      })

      const info = await storage.head(key('head.bin'))
      expect(info?.size).toBe(10)
      expect(info?.contentType).toBe('application/pdf')
      expect(info?.metadata).toEqual({ name: 'a.pdf' })
      expect(info).not.toHaveProperty('body')
    })

    test('a missing object is null, and delete of a missing object does nothing', async () => {
      const storage = await open()
      expect(await storage.get(key('missing'))).toBeNull()
      expect(await storage.head(key('missing'))).toBeNull()
      await storage.delete(key('missing'))
    })

    test('delete removes the object', async () => {
      const storage = await open()
      await storage.put(key('delete/me'), 'x')
      await storage.delete(key('delete/me'))

      expect(await storage.head(key('delete/me'))).toBeNull()
      expect((await storage.list({ prefix: key('delete/') })).objects).toEqual([])
    })

    test('keys keep spaces, accents and reserved characters', async () => {
      const storage = await open()
      const file = key("pasta/relatório (1) + anexo's & cópia=#2!*.txt")
      await storage.put(file, 'x')

      expect((await storage.head(file))?.key).toBe(file)
      expect((await storage.list({ prefix: key('pasta/') })).objects.map((item) => item.key)).toEqual([
        file,
      ])
      await storage.delete(file)
      expect(await storage.head(file)).toBeNull()
    })

    test('list returns the keys of a prefix in order, page by page', async () => {
      const storage = await open()
      const files = ['list/b', 'list/a', 'list/c/d', 'list/c/e', 'list-other']
      await Promise.all(files.map((file) => storage.put(key(file), file)))

      const all = await storage.list({ prefix: key('list/') })
      expect(all.objects.map((item) => item.key)).toEqual(
        ['list/a', 'list/b', 'list/c/d', 'list/c/e'].map(key),
      )
      expect(all.cursor).toBeUndefined()
      expect(all.objects[0]?.size).toBe('list/a'.length)
      expect(all.objects[0]?.lastModified).toBeInstanceOf(Date)

      const first = await storage.list({ prefix: key('list/'), limit: 3 })
      expect(first.objects).toHaveLength(3)
      expect(first.cursor).toBeString()
      const second = await storage.list({ prefix: key('list/'), limit: 3, cursor: first.cursor })
      expect(second.cursor).toBeUndefined()
      expect([...first.objects, ...second.objects]).toEqual(all.objects)

      expect((await storage.list({ prefix: key('list/c/') })).objects).toHaveLength(2)
      expect((await storage.list({ prefix: key('nothing/') })).objects).toEqual([])
    })

    test('invalid keys and options are rejected', async () => {
      const storage = await open()
      const invalidKeys = ['', '/a', 'a/', 'a//b', '../a', 'a/../b', 'a/./b', 'a\\b', 'a\nb']
      const calls = [
        ...invalidKeys.flatMap((invalid) => [
          storage.put(invalid, 'x'),
          storage.get(invalid),
          storage.head(invalid),
          storage.delete(invalid),
          storage.signedUrl(invalid, { method: 'GET', expiresIn: 60 }),
        ]),
        storage.put(key('meta'), 'x', { metadata: { 'Not Valid': '1' } }),
        storage.list({ limit: 0 }),
        storage.list({ limit: 1001 }),
      ]
      const results = await Promise.allSettled(calls)
      expect(
        results.every((result) => result.status === 'rejected' && result.reason instanceof StorageError),
      ).toBe(true)
    })

    test.if(!capabilities.signedUrls)('signedUrl is null without support', async () => {
      const storage = await open()
      expect(await storage.signedUrl(key('signed'), { method: 'GET', expiresIn: 60 })).toBeNull()
    })

    test.if(capabilities.signedUrls)('signed URLs upload and download without the API', async () => {
      const storage = await open()
      const file = key('signed/relatório (1).pdf')
      const uploadUrl = await storage.signedUrl(file, {
        method: 'PUT',
        expiresIn: 60,
        contentType: 'application/pdf',
      })
      const upload = await fetch(String(uploadUrl), {
        method: 'PUT',
        headers: { 'content-type': 'application/pdf' },
        body: 'signed body',
      })
      expect(upload.status).toBe(200)
      expect((await storage.head(file))?.contentType).toBe('application/pdf')

      const downloadUrl = await storage.signedUrl(file, { method: 'GET', expiresIn: 60 })
      const download = await fetch(String(downloadUrl))
      expect(download.status).toBe(200)
      expect(await download.text()).toBe('signed body')

      const unsigned = await fetch(String(downloadUrl).replace(/X-Amz-Signature=\w{4}/, '$&0000'))
      expect(unsigned.status).toBe(403)
    })

    test('cleanup', async () => {
      const storage = await open()
      const page = await storage.list({ prefix: `${prefix}/` })
      await Promise.all(page.objects.map((object) => storage.delete(object.key)))
      expect((await storage.list({ prefix: `${prefix}/` })).objects).toEqual([])
    })
  })
}

import { expect, open, test } from 'nsh/test'
import { initialDocument, storageKey } from './design'
import { componentIds } from './registry'
import { contrast, createPalette } from './tokens'

test('all catalog layers are present and previews work directly and in isolation', async () => {
  const app = await open('./App.tsx', { width: 1500, height: 800 })
  expect(componentIds.length).toBe(67)
  for (const id of componentIds) expect(app.shows('id:layer-' + id)).toBe(true)
  await app.press('id:card-button >> Run (0)')
  expect(app.texts()).toContain('Run (1)')
  await app.press('id:layer-drawer')
  await app.press('Isolate preview')
  await app.press('Open drawer')
  expect(app.texts()).toContain('Settings stay in reach while you work.')
  await app.press('Close')
  await app.press('Back to canvas')
  expect(app.texts()).toContain('Organisms')
  await app.press('id:visibility-drawer')
  expect(app.shows('id:card-drawer')).toBe(false)
  await app.press('Undo')
  expect(app.shows('id:card-drawer')).toBe(true)
})

test('token and appearance edits support undo, redo, persistence and export', async () => {
  const app = await open('./App.tsx', { width: 1500, height: 800 })
  await app.press('+ Radius')
  await app.clear('label:Brand color')
  await app.type('label:Brand color', '#3355aa')
  await app.submit('label:Brand color')
  await app.press('+ Font size')
  const saved = app.storage()[storageKey]
  expect(JSON.parse(saved)).toEqual({
    ...initialDocument,
    seed: '#3355aa',
    fontSize: 17,
    appearance: { button: { radius: 15 } },
  })
  await app.press('Undo')
  expect(JSON.parse(app.storage()[storageKey]).fontSize).toBe(16)
  await app.press('Redo')
  expect(app.storage()[storageKey]).toBe(saved)
  await app.press('Export design')
  expect(JSON.parse(app.clipboard() ?? '{}')).toEqual(JSON.parse(saved))
  const reopened = await open('./App.tsx', {
    width: 390,
    height: 800,
    storage: { [storageKey]: saved },
  })
  await reopened.press('Layers')
  await reopened.press('id:layer-button')
  expect(reopened.value('label:Brand color')).toBe('#3355aa')
  expect(reopened.texts()).toContain('15')
})

test('gallery and detail pages use native controls and return to the editor', async () => {
  const app = await open('./App.tsx', { width: 1000, height: 800 })
  await app.press('Gallery')
  await app.press('Drawer')
  await app.press('Open drawer')
  await app.press('Close')
  await app.press('All components')
  await app.press('Back to Studio')
  expect(app.shows('id:layer-drawer')).toBe(true)
})

test('a file pick can be removed and an imported layout can be undone', async () => {
  const app = await open('./App.tsx', { width: 1500, height: 800 })
  app.onPick(() => [{ name: 'notes.txt', data: new TextEncoder().encode('Design notes') }])
  await app.press('id:card-file-upload >> Choose files')
  await app.press('Remove notes.txt')
  expect(app.shows('Remove notes.txt')).toBe(false)

  const previousWebBackup = {
    version: 1,
    seed: '#334455',
    accent: '#ff8844',
    font: 'Georgia',
    appearance: { button: { radius: 11 } },
    positions: { button: { x: 80, y: 90 } },
    hidden: ['card'],
  }
  app.onPick(() => [
    { name: 'design.json', data: new TextEncoder().encode(JSON.stringify(previousWebBackup)) },
  ])
  await app.press('Import design')
  expect(JSON.parse(app.storage()[storageKey])).toEqual({ ...previousWebBackup, fontSize: 16 })
  expect(app.shows('id:card-card')).toBe(false)
  await app.press('Undo')
  expect(app.shows('id:card-card')).toBe(true)
})

test('moving a card and restoring automatic layout participate in history', async () => {
  const app = await open('./App.tsx', { width: 1400, height: 800 })
  await app.drag('id:select-tokens', { x: 60, y: 45 })
  const saved = JSON.parse(app.storage()[storageKey])
  expect(Object.keys(saved.positions)).toEqual(['tokens'])
  await app.press('Auto layout')
  expect(JSON.parse(app.storage()[storageKey]).positions).toEqual({})
  await app.press('Undo')
  expect(JSON.parse(app.storage()[storageKey]).positions).toEqual(saved.positions)
})

test('catalog cards built on the behaviors layer answer the keyboard', async () => {
  const app = await open('./App.tsx', { width: 1000, height: 800, platform: 'macos' })
  await app.press('Gallery')
  await app.press('Tabs')
  expect(app.texts()).toContain('Project and team information.')
  await app.press('History')
  await app.keyboard.press('left')
  expect(app.texts()).toContain('Project and team information.')
  expect(app.texts()).not.toContain('Latest updates appear here.')
  await app.press('All components')
  await app.press('Menu')
  await app.press('Actions')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  expect(app.texts()).toContain('Duplicate')
  expect(app.texts()).not.toContain('Rename')
})

test('the brand follows the two seed colors', async () => {
  const ink = createPalette('#111111', '#d97746')
  expect(ink.onPrimary).toBe('#ffffff')
  expect(ink.primaryHover).toBe('#303030')
  expect(ink.accentSoft).toBe('#faefe9')
  const sun = createPalette('#ffd60a', '#1d4ed8')
  expect(sun.onPrimary).toBe('#000000')
  for (const brand of [ink, sun]) {
    expect(contrast(brand.primary, brand.onPrimary) >= 4.5).toBe(true)
    expect(contrast(brand.accentSoft, brand.onAccentSoft) >= 4.5).toBe(true)
  }

  const app = await open('./App.tsx', { width: 1500, height: 800 })
  expect(app.viewStyle('id:card-button >> id:run')?.backgroundColor).toBe('#111111ff')
  expect(app.spanStyle('id:card-button >> Run (0)').fontFamily).toBe('DM Sans')
  await app.clear('label:Brand color')
  await app.type('label:Brand color', '#ffd60a')
  await app.submit('label:Brand color')
  expect(app.viewStyle('id:card-button >> id:run')?.backgroundColor).toBe('#ffd60aff')
  expect(app.spanStyle('id:card-button >> Run (0)').color).toBe('#000000ff')
  await app.press('Reset design')
  expect(app.viewStyle('id:card-button >> id:run')?.backgroundColor).toBe('#111111ff')
})

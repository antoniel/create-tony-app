import defaults from './design-defaults.json'
import { context, host, platform, Storage, type HostValue } from 'nsh'
import { componentIds, type ComponentId } from './registry'
export type { Point } from 'nsh/types'
import type { Point } from 'nsh/types'
export interface Appearance {
  radius: number
  padding: number
  background: string
  color: string
}
export const fontChoices = ['DM Sans', 'Inter', 'Georgia', 'monospace'] as const
export type Font = (typeof fontChoices)[number]
export interface StudioDocument {
  version: 1
  seed: string
  accent: string
  font: Font
  fontSize: number
  appearance: Partial<Record<ComponentId, Partial<Appearance>>>
  positions: Record<string, Point>
  hidden: string[]
}
export const initialDocument = parseDocument(JSON.stringify(defaults))
export const initialAppearance: Appearance = {
  radius: 14,
  padding: 12,
  background: '#f5f0f0',
  color: '#000000',
}
export const storageKey = 'tony.design-studio.v1'
export const cardWidth = 320
export const cardHeight = 280
export async function loadDesign(): Promise<StudioDocument> {
  let saved = await Storage.getItem(storageKey)
  if (saved === null && platform.os === 'web' && host.available()) {
    saved = await host.call<string | null>('studio.readLegacyDraft')
  }
  if (saved !== null) return parseDocument(saved)
  const previous = await Storage.getItem('tony-studio.design.v1')
  if (previous === null) return initialDocument
  const legacy = JSON.parse(previous)
  const appearance: StudioDocument['appearance'] = {}
  for (const id of componentIds) {
    const entry = legacy.overrides?.[id]
    if (entry) appearance[id] = { background: entry.color, radius: entry.radius }
  }
  return parseDocument(
    JSON.stringify({
      ...initialDocument,
      seed: legacy.brand,
      fontSize: legacy.fontSize,
      appearance,
    }),
  )
}

export function parseDocument(text: string): StudioDocument {
  const value: HostValue = JSON.parse(text)
  if (
    !object(value) ||
    value.version !== 1 ||
    !isHex(value.seed) ||
    !isHex(value.accent) ||
    !isFont(value.font) ||
    (value.fontSize !== undefined && !bounded(value.fontSize, 12, 20)) ||
    !object(value.appearance) ||
    !object(value.positions) ||
    !Array.isArray(value.hidden) ||
    !value.hidden.every((id) => isNodeName(id))
  )
    throw new Error('Invalid design document')
  const appearance: StudioDocument['appearance'] = {}
  for (const id of componentIds) {
    const entry = value.appearance[id]
    if (entry === undefined) continue
    if (!object(entry)) throw new Error(`Invalid appearance: ${id}`)
    const style: Partial<Appearance> = {}
    for (const key of ['radius', 'padding'] as const) {
      if (entry[key] === undefined) continue
      if (!bounded(entry[key], 0, 64)) throw new Error(`Invalid appearance: ${id}`)
      style[key] = entry[key]
    }
    for (const key of ['background', 'color'] as const) {
      if (entry[key] === undefined) continue
      if (!isHex(entry[key])) throw new Error(`Invalid appearance: ${id}`)
      style[key] = entry[key]
    }
    appearance[id] = style
  }
  const positions: Record<string, Point> = {}
  for (const [id, point] of Object.entries(value.positions)) {
    if (
      !/^[a-z][a-z0-9-]{0,99}$/.test(id) ||
      !object(point) ||
      !bounded(point.x, -100000, 100000) ||
      !bounded(point.y, -100000, 100000)
    )
      throw new Error('Invalid node position')
    positions[id] = { x: point.x, y: point.y }
  }
  return {
    version: 1,
    fontSize: value.fontSize ?? 16,
    seed: value.seed,
    accent: value.accent,
    font: value.font,
    appearance,
    positions,
    hidden: value.hidden,
  }
}
export interface History<T> {
  past: T[]
  present: T
  future: T[]
}
export function commit<T>(history: History<T>, next: T): History<T> {
  if (JSON.stringify(next) === JSON.stringify(history.present)) return history
  return { past: [...history.past.slice(-49), history.present], present: next, future: [] }
}
export function undo<T>(history: History<T>): History<T> {
  if (!history.past.length) return history
  return {
    past: history.past.slice(0, -1),
    present: history.past[history.past.length - 1],
    future: [history.present, ...history.future],
  }
}
export function redo<T>(history: History<T>): History<T> {
  if (!history.future.length) return history
  return {
    past: [...history.past, history.present],
    present: history.future[0],
    future: history.future.slice(1),
  }
}

// These guards validate the types of values decoded from external JSON backups.
/* oxlint-disable anti-slop/no-runtime-typeof */
export function isHex(value: HostValue): value is string {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)
}
export function isFont(value: HostValue): value is Font {
  return fontChoices.some((font) => font === value)
}
function object(value: HostValue): value is Record<string, HostValue> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
function bounded(value: HostValue, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
}
function isNodeName(value: HostValue): value is string {
  return typeof value === 'string' && value.length < 100
}

/* oxlint-enable anti-slop/no-runtime-typeof */

export const PreviewAppearance = context<Partial<Appearance>>({})
export const PreviewTheme = context({
  color: '#000000',
  fontFamily: 'DM Sans',
  fontSize: 16,
  letterSpacing: -0.48,
})

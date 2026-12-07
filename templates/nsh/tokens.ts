// The design foundations of the app. DESIGN.md at the workspace root explains each choice.
// Two seed colors set the brand. Every other brand color is derived from them here.
import { computed, reduceMotion, signal } from 'nsh'
import sans from './fonts/dm-sans-latin-400-normal.woff2'
import './fonts/dm-sans-latin-500-normal.woff2'
import './fonts/dm-sans-latin-600-normal.woff2'
import serif from './fonts/playfair-display-latin-500-italic.woff2'
import defaults from './design-defaults.json'

export interface Palette {
  // From `seed`.
  primary: string
  primaryHover: string
  primaryPressed: string
  onPrimary: string
  focus: string
  // From `accent`.
  accent: string
  accentSoft: string
  accentSoftStrong: string
  onAccentSoft: string
  // Fixed neutrals.
  surface: string
  fill1: string
  fill2: string
  groundDark: string
  onDark: string
  onDarkMuted: string
  text: string
  textMuted: string
  textQuiet: string
  border: string
  divider: string
}

export const fonts = { sans, serif }
export const radius = { tile: 14, panel: 20, card: 32, full: 999 }
export const space = [4, 8, 12, 16, 24, 32, 40, 56] as const
export const shadow = '0 11px 28px rgba(0, 0, 0, 0.094)'
export const shadowStrong = '0 16px 40px rgba(0, 0, 0, 0.15)'
export const ease = 'cubic-bezier(0.16, 1, 0.3, 1)'

export const type = {
  display: step(64, 0.95, 600, -0.03),
  title: step(34, 1.04, 600, -0.035),
  heading: step(24, 1.25, 500, -0.03),
  label: step(20, 1.5, 500, -0.02),
  lead: step(18, 1.4, 400, -0.03),
  body: step(16, 1.4, 400, -0.03),
  action: step(16, 1, 600, -0.03),
  caption: step(13, 1.4, 400, 0),
}

const seeds = signal({ seed: defaults.seed, accent: defaults.accent })

// The brand of the app. Components read it as `Brand().primary`, and follow it when it changes.
export const Brand = computed(() => createPalette(seeds().seed, seeds().accent))

export function createPalette(seed: string, accent: string): Palette {
  const onPrimary = readableOn(seed)
  return {
    primary: seed,
    primaryHover: mix(seed, onPrimary, 0.13),
    primaryPressed: mix(seed, onPrimary, 0.22),
    onPrimary,
    focus: seed,
    accent,
    accentSoft: mix(accent, '#ffffff', 0.88),
    accentSoftStrong: mix(accent, '#ffffff', 0.68),
    onAccentSoft: mix(accent, '#000000', 0.55),
    surface: '#ffffff',
    fill1: '#f5f0f0',
    fill2: '#ede8e8',
    groundDark: '#0a0a0a',
    onDark: '#ffffff',
    onDarkMuted: '#b1b8c8',
    text: '#000000',
    textMuted: '#4e515d',
    textQuiet: '#6b7080',
    border: '#c4c4c4',
    divider: '#e9eaef',
  }
}

// Black or white, whichever has more contrast on `color`.
export function readableOn(color: string) {
  return contrast(color, '#ffffff') >= contrast(color, '#000000') ? '#ffffff' : '#000000'
}

export function contrast(a: string, b: string) {
  const [high, low] = [luminance(a), luminance(b)].toSorted((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

// `amount` of the way from `from` to `to`, in sRGB.
export function mix(from: string, to: string, amount: number) {
  const start = channels(from)
  const end = channels(to)
  return (
    '#' +
    start
      .map((value, index) =>
        Math.round(value + (end[index] - value) * amount)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

// Changes the brand of the whole app.
export function setBrand(seed: string, accent: string) {
  if (seeds().seed !== seed || seeds().accent !== accent) seeds.set({ seed, accent })
}

// The tracking that the type scale gives to text of this size, in points.
export function tracking(fontSize: number) {
  return fontSize * -0.03
}

// The focus ring. Use it as `focusVisibleStyle`, so only the keyboard shows it.
export function ring() {
  return { outlineWidth: 2, outlineColor: Brand().focus, outlineOffset: 2 }
}

// The transition of color and fill changes.
export function quick() {
  return { transitionProperty: 'colors, transform', transitionDuration: reduceMotion() ? 0 : 180 }
}

function luminance(color: string) {
  const [red, green, blue] = channels(color).map((value) => {
    const part = value / 255
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function channels(color: string) {
  return [1, 3, 5].map((start) => Number.parseInt(color.slice(start, start + 2), 16))
}

function step(fontSize: number, line: number, fontWeight: number, track: number) {
  return {
    fontSize,
    lineHeight: Math.round(fontSize * line),
    fontWeight,
    letterSpacing: fontSize * track,
  }
}

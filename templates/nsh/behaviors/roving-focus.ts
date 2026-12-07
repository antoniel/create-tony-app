import { signal } from 'nsh'
import type { Part, PrimitiveContext } from './primitive'

export type Orientation = 'horizontal' | 'vertical' | 'both'

// One Tab stop for a group of parts. The arrow keys, Home and End move the focus inside it.
export function createRovingFocus<Options, State>(
  context: PrimitiveContext<Options, State>,
  config: {
    slot: string
    orientation?: Orientation
    // Arrows past an end go to the other end (default true).
    loop?: boolean
    // The part Tab enters on before any had the focus, such as the selected one. Default: the first.
    preferred?: (part: Part) => boolean
    // Runs when the keyboard moves the focus, for groups where focus selects.
    moved?: (part: Part) => void
  },
) {
  const focused = signal<string | null>(null)
  const enabled = () => context.parts(config.slot).filter((part) => !part.disabled())

  function tabStop(part: Part) {
    const parts = enabled()
    const holder =
      parts.find((other) => other.key === focused()) ??
      parts.find((other) => config.preferred?.(other)) ??
      parts[0]
    return holder?.key === part.key
  }

  function focus(part: Part | undefined, fromKeyboard = false) {
    if (!part) return
    focused.set(part.key)
    part.focus()
    if (fromKeyboard) config.moved?.(part)
  }

  function step(from: Part, delta: 1 | -1) {
    const parts = enabled()
    const index = parts.findIndex((part) => part.key === from.key)
    const next = index + delta
    const loop = config.loop ?? true
    if (next >= 0 && next < parts.length) return parts[next]
    return loop ? parts[(next + parts.length) % parts.length] : undefined
  }

  function keys(part: Part) {
    const orientation = config.orientation ?? 'horizontal'
    const next = () => focus(step(part, 1), true)
    const previous = () => focus(step(part, -1), true)
    const ends = {
      home: () => focus(enabled()[0], true),
      end: () => focus(enabled().at(-1), true),
    }
    if (orientation === 'horizontal') return { ...ends, right: next, left: previous }
    if (orientation === 'vertical') return { ...ends, down: next, up: previous }
    return { ...ends, right: next, left: previous, down: next, up: previous }
  }

  return {
    tabStop,
    keys,
    focus,
    // Call from the slot's `focus`, so a press or Tab also moves the Tab stop.
    entered: (part: Part) => focused.set(part.key),
    // Forget which part had the focus, so `preferred` decides the Tab stop again.
    reset: () => focused.set(null),
    first: () => focus(enabled()[0]),
    last: () => focus(enabled().at(-1)),
  }
}

import type { Part, PrimitiveContext } from './primitive'

const characters = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('')

// Typing letters moves to the next part whose text starts with them.
export function createTypeahead<Options, State>(
  context: PrimitiveContext<Options, State>,
  config: { slot: string; match: (part: Part) => void; resetAfter?: number },
) {
  let typed = ''
  let last = 0

  function type(character: string, from: Part) {
    const now = Date.now()
    typed = now - last > (config.resetAfter ?? 600) ? character : typed + character
    last = now
    const parts = context.parts(config.slot).filter((part) => !part.disabled())
    const start = parts.findIndex((part) => part.key === from.key)
    // A single letter pressed again goes to the next match; a longer text may stay on this part.
    const offset = typed.length === 1 ? 1 : 0
    const ordered = [...parts.slice(start + offset), ...parts.slice(0, start + offset)]
    const found = ordered.find((part) => part.textValue.toLowerCase().startsWith(typed))
    if (found) config.match(found)
  }

  return {
    keys(part: Part): Record<string, () => void> {
      return Object.fromEntries(
        characters.map((character) => [character, () => type(character, part)]),
      )
    },
  }
}

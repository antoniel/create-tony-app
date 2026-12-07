import { signal } from 'nsh'
import { createChange, type ChangeDetails } from './change'
import type { Part, PrimitiveContext } from './primitive'

export type OpenReason = 'trigger-press' | 'trigger-key' | 'item-press' | 'dismiss'

export interface PopupOptions {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails<OpenReason>) => void
}

// The open state of something shown on top of the page: a menu, a popover, a list of options.
// It opens from a trigger, says which part takes the focus, and gives the focus back on close.
export function createPopup<Options extends PopupOptions, State extends { open: boolean }>(
  context: PrimitiveContext<Options, State>,
  config: { trigger: string; items?: string },
) {
  // The item that takes the focus once the popup shows: an end of the list, or one part.
  const entry = signal<'first' | 'last' | string | null>(null)
  const change = createChange<boolean, OpenReason>({
    controlled: () => context.options.open,
    notify: (next, details) => context.options.onOpenChange?.(next, details),
    // SAFETY: `State` has `open`, and a patch with only that key is a partial state.
    commit: (next) => context.set({ open: next } as Partial<State>),
  })

  function open(reason: OpenReason, focus: 'first' | 'last' | string = 'first') {
    entry.set(focus)
    return change(true, reason)
  }

  function close(reason: OpenReason, returnFocus = true) {
    if (!context.state().open) return false
    entry.set(null)
    const closed = change(false, reason)
    if (closed && returnFocus) context.parts(config.trigger)[0]?.focus()
    return closed
  }

  return {
    open,
    close,
    toggle: (reason: OpenReason) => (context.state().open ? close(reason) : open(reason)),
    // For an item's `autoFocus`: true for the part the popup opens on.
    opensOn(part: Part) {
      const target = entry()
      if (target === null || !config.items || !context.state().open) return false
      const items = context.parts(config.items).filter((item) => !item.disabled())
      if (target === 'first') return items[0]?.key === part.key
      if (target === 'last') return items.at(-1)?.key === part.key
      return (items.find((item) => item.key === target) ?? items[0])?.key === part.key
    },
    // Call from an item's `focus`, so the popup stops directing the focus.
    entered: () => entry.set(null),
  }
}

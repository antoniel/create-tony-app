import {
  createChange,
  createParts,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
} from '..'

export interface AccordionOptions {
  value?: string[]
  defaultValue?: string[]
  // Several panels may be open at once (default true).
  multiple?: boolean
  onValueChange?: (value: string[], details: ChangeDetails<'trigger-press'>) => void
}

// Sections that open and close. Up, Down, Home and End move between the triggers.
export const accordion = definePrimitive({
  name: 'accordion',
  state: (options: AccordionOptions) => ({ value: options.value ?? options.defaultValue ?? [] }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange<string[], 'trigger-press'>({
      controlled: () => context.options.value,
      notify: (value, details) => context.options.onValueChange?.(value, details),
      commit: (value) => context.set({ value }),
    })
    // Every trigger stays a Tab stop, as the accordion pattern asks; the arrows are a shortcut.
    const roving = createRovingFocus(context, { slot: 'trigger', orientation: 'vertical' })
    return {
      roving,
      toggle(key: string) {
        const open = context.state().value
        if (open.includes(key))
          return change(
            open.filter((other) => other !== key),
            'trigger-press',
          )
        return change(context.options.multiple === false ? [key] : [...open, key], 'trigger-press')
      },
    }
  },
  slots: (slot) => ({
    root: slot({}),
    trigger: slot({
      role: 'button',
      accessibility: ({ state, part }) => ({ expanded: state.value.includes(part.key) }),
      flags: ({ state, part }) => ({ open: state.value.includes(part.key) }),
      press: ({ api, part }) => api.toggle(part.key),
      keys: ({ api, part }) => api.roving.keys(part),
    }),
    panel: slot({
      role: 'region',
      present: ({ state, part }) => state.value.includes(part.key),
    }),
  }),
})

export const {
  Root: Accordion,
  Trigger: AccordionTrigger,
  Panel: AccordionPanel,
} = createParts(accordion)

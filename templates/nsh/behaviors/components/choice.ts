import {
  createChange,
  createParts,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
  type Orientation,
} from '..'

export interface ChoiceOptions {
  value?: string
  defaultValue?: string
  orientation?: Orientation
  onValueChange?: (value: string, details: ChangeDetails<'item-press' | 'list-navigation'>) => void
}

// One choice from several, as radios, radio cards and segmented controls make:
// one Tab stop, and the arrow keys move the focus and choose.
export const choice = definePrimitive({
  name: 'choice',
  state: (options: ChoiceOptions) => ({ value: options.value ?? options.defaultValue ?? '' }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange<string, 'item-press' | 'list-navigation'>({
      controlled: () => context.options.value,
      notify: (value, details) => context.options.onValueChange?.(value, details),
      commit: (value) => context.set({ value }),
    })
    const roving = createRovingFocus(context, {
      slot: 'item',
      orientation: context.options.orientation ?? 'both',
      preferred: (item) => item.key === context.state().value,
      moved: (item) => change(item.key, 'list-navigation'),
    })
    return { roving, choose: (value: string) => change(value, 'item-press') }
  },
  slots: (slot) => ({
    root: slot({ role: 'radiogroup' }),
    item: slot({
      role: 'radio',
      accessibility: ({ state, part }) => ({ checked: part.key === state.value }),
      flags: ({ state, part }) => ({ checked: part.key === state.value }),
      tabStop: ({ api, part }) => api.roving.tabStop(part),
      press: ({ api, part }) => api.choose(part.key),
      keys: ({ api, part }) => api.roving.keys(part),
      focus: ({ api, part }) => api.roving.entered(part),
    }),
  }),
})

export const { Root: Choice, Item: ChoiceItem } = createParts(choice)

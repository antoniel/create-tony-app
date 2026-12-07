import {
  createChange,
  createParts,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
} from '..'

export interface RatingOptions {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number, details: ChangeDetails<'item-press' | 'list-navigation'>) => void
}

// A radio group of stars: one Tab stop, arrows move and rate, every star up to the value is filled.
export const rating = definePrimitive({
  name: 'rating',
  state: (options: RatingOptions) => ({ value: options.value ?? options.defaultValue ?? 0 }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange<number, 'item-press' | 'list-navigation'>({
      controlled: () => context.options.value,
      notify: (value, details) => context.options.onValueChange?.(value, details),
      commit: (value) => context.set({ value }),
    })
    const roving = createRovingFocus(context, {
      slot: 'star',
      preferred: (star) => Number(star.key) === context.state().value,
      moved: (star) => change(Number(star.key), 'list-navigation'),
    })
    return { roving, rate: (value: number) => change(value, 'item-press') }
  },
  slots: (slot) => ({
    root: slot({ role: 'radiogroup' }),
    star: slot({
      role: 'radio',
      accessibility: ({ state, part }) => ({ checked: Number(part.key) === state.value }),
      flags: ({ state, part }) => ({ filled: Number(part.key) <= state.value }),
      tabStop: ({ api, part }) => api.roving.tabStop(part),
      press: ({ api, part }) => api.rate(Number(part.key)),
      keys: ({ api, part }) => api.roving.keys(part),
      focus: ({ api, part }) => api.roving.entered(part),
    }),
  }),
})

export const { Root: Rating, Star: RatingStar } = createParts(rating)

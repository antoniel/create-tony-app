import {
  createChange,
  createParts,
  createRovingFocus,
  definePrimitive,
  type ChangeDetails,
} from '..'

export interface TabsOptions {
  value?: string
  defaultValue?: string
  // `"manual"`: arrows move the focus only, and Enter or Space selects (default `"automatic"`).
  activation?: 'automatic' | 'manual'
  onValueChange?: (value: string, details: ChangeDetails<'item-press' | 'list-navigation'>) => void
}

// Tabs: one Tab stop in the list, arrows move between tabs, and one panel shows.
export const tabs = definePrimitive({
  name: 'tabs',
  state: (options: TabsOptions) => ({ value: options.value ?? options.defaultValue ?? '' }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange<string, 'item-press' | 'list-navigation'>({
      controlled: () => context.options.value,
      notify: (value, details) => context.options.onValueChange?.(value, details),
      commit: (value) => context.set({ value }),
    })
    const roving = createRovingFocus(context, {
      slot: 'tab',
      preferred: (tab) => tab.key === context.state().value,
      moved: (tab) => {
        if (context.options.activation !== 'manual') change(tab.key, 'list-navigation')
      },
    })
    return { roving, select: (value: string) => change(value, 'item-press') }
  },
  slots: (slot) => ({
    root: slot({}),
    list: slot({ role: 'tablist' }),
    tab: slot({
      role: 'tab',
      accessibility: ({ state, part }) => ({ selected: part.key === state.value }),
      flags: ({ state, part }) => ({ selected: part.key === state.value }),
      tabStop: ({ api, part }) => api.roving.tabStop(part),
      press: ({ api, part }) => api.select(part.key),
      keys: ({ api, part }) => api.roving.keys(part),
      focus: ({ api, part }) => api.roving.entered(part),
    }),
    panel: slot({
      role: 'tabpanel',
      present: ({ state, part }) => part.key === state.value,
    }),
  }),
})

export const { Root: Tabs, List: TabList, Tab, Panel: TabPanel } = createParts(tabs)

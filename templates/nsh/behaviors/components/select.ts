import {
  createChange,
  createParts,
  createPopup,
  createRovingFocus,
  createTypeahead,
  definePrimitive,
  type ChangeDetails,
  type PopupOptions,
} from '..'

export interface SelectOptions extends PopupOptions {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: ChangeDetails<'item-press'>) => void
}

// A button that shows the chosen option and opens a list to choose another.
// The list opens on the chosen option; arrows and letters move, a press chooses and closes.
export const select = definePrimitive({
  name: 'select',
  state: (options: SelectOptions) => ({
    open: options.open ?? options.defaultOpen ?? false,
    value: options.value ?? options.defaultValue ?? '',
  }),
  sync: (options) => {
    if (options.open !== undefined && options.value !== undefined) {
      return { open: options.open, value: options.value }
    }
    if (options.open !== undefined) return { open: options.open }
    if (options.value !== undefined) return { value: options.value }
    return {}
  },
  api: (context) => {
    const popup = createPopup(context, { trigger: 'trigger', items: 'option' })
    const roving = createRovingFocus(context, {
      slot: 'option',
      orientation: 'vertical',
      preferred: (option) => popup.opensOn(option),
    })
    const typeahead = createTypeahead(context, {
      slot: 'option',
      match: (option) => roving.focus(option),
    })
    const change = createChange<string, 'item-press'>({
      controlled: () => context.options.value,
      notify: (value, details) => context.options.onValueChange?.(value, details),
      commit: (value) => context.set({ value }),
    })
    const show = () => {
      roving.reset()
      popup.open('trigger-key', context.state().value || 'first')
    }
    return {
      popup,
      roving,
      typeahead,
      show,
      choose(value: string) {
        change(value, 'item-press')
        popup.close('item-press')
      },
    }
  },
  slots: (slot) => ({
    root: slot({}),
    trigger: slot({
      role: 'combobox',
      accessibility: ({ state }) => ({ expanded: state.open, hasPopup: true }),
      flags: ({ state }) => ({ open: state.open, empty: state.value === '' }),
      press: ({ api, state }) => (state.open ? api.popup.close('trigger-press') : api.show()),
      keys: ({ api }) => ({ down: api.show, up: api.show }),
    }),
    popup: slot({
      role: 'listbox',
      present: ({ state }) => state.open,
      overlay: { anchor: 'trigger', dismiss: (api) => api.popup.close('dismiss') },
    }),
    option: slot({
      role: 'option',
      accessibility: ({ state, part }) => ({ selected: part.key === state.value }),
      flags: ({ state, part }) => ({ selected: part.key === state.value }),
      tabStop: ({ api, part }) => api.roving.tabStop(part),
      autoFocus: ({ api, part }) => api.popup.opensOn(part),
      press: ({ api, part }) => api.choose(part.key),
      keys: ({ api, part }) => ({ ...api.typeahead.keys(part), ...api.roving.keys(part) }),
      focus: ({ api, part }) => {
        api.popup.entered()
        api.roving.entered(part)
      },
    }),
  }),
})

export const {
  Root: Select,
  Trigger: SelectTrigger,
  Popup: SelectPopup,
  Option: SelectOption,
} = createParts(select)

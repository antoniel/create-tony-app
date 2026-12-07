import {
  createParts,
  createPopup,
  createRovingFocus,
  createTypeahead,
  definePrimitive,
  type OpenReason,
  type PopupOptions,
} from '..'

export interface MenuOptions extends PopupOptions {
  onSelect?: (value: string) => void
}

// A button that opens a list of actions. Down or Up opens it on the first or last item,
// arrows and letters move inside, a press runs an item, and Escape gives the focus back.
export const menu = definePrimitive({
  name: 'menu',
  state: (options: MenuOptions) => ({ open: options.open ?? options.defaultOpen ?? false }),
  sync: (options) => (options.open === undefined ? {} : { open: options.open }),
  api: (context) => {
    const popup = createPopup(context, { trigger: 'trigger', items: 'item' })
    const roving = createRovingFocus(context, {
      slot: 'item',
      orientation: 'vertical',
      preferred: (item) => popup.opensOn(item),
    })
    const typeahead = createTypeahead(context, {
      slot: 'item',
      match: (item) => roving.focus(item),
    })
    return {
      popup,
      roving,
      typeahead,
      // Opens on an end of the list, whichever item had the focus the last time.
      show(reason: OpenReason, focus: 'first' | 'last') {
        roving.reset()
        popup.open(reason, focus)
      },
      select(value: string) {
        context.options.onSelect?.(value)
        popup.close('item-press')
      },
    }
  },
  slots: (slot) => ({
    root: slot({}),
    trigger: slot({
      role: 'button',
      accessibility: ({ state }) => ({ expanded: state.open, hasPopup: true }),
      flags: ({ state }) => ({ open: state.open }),
      press: ({ api, state }) =>
        state.open ? api.popup.close('trigger-press') : api.show('trigger-press', 'first'),
      keys: ({ api }) => ({
        down: () => api.show('trigger-key', 'first'),
        up: () => api.show('trigger-key', 'last'),
      }),
    }),
    popup: slot({
      role: 'menu',
      present: ({ state }) => state.open,
      overlay: { anchor: 'trigger', dismiss: (api) => api.popup.close('dismiss') },
    }),
    item: slot({
      role: 'menuitem',
      tabStop: ({ api, part }) => api.roving.tabStop(part),
      autoFocus: ({ api, part }) => api.popup.opensOn(part),
      press: ({ api, part }) => api.select(part.key),
      keys: ({ api, part }) => ({ ...api.typeahead.keys(part), ...api.roving.keys(part) }),
      focus: ({ api, part }) => {
        api.popup.entered()
        api.roving.entered(part)
      },
    }),
  }),
})

export const {
  Root: Menu,
  Trigger: MenuTrigger,
  Popup: MenuPopup,
  Item: MenuItem,
} = createParts(menu)

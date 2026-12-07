import { createParts, createPopup, definePrimitive, type PopupOptions } from '..'

// A button that opens a panel beside it. Escape or a press outside closes it,
// and the focus returns to the button.
export const popover = definePrimitive({
  name: 'popover',
  state: (options: PopupOptions) => ({ open: options.open ?? options.defaultOpen ?? false }),
  sync: (options) => (options.open === undefined ? {} : { open: options.open }),
  api: (context) => ({ popup: createPopup(context, { trigger: 'trigger' }) }),
  slots: (slot) => ({
    root: slot({}),
    trigger: slot({
      role: 'button',
      accessibility: ({ state }) => ({ expanded: state.open, hasPopup: true }),
      flags: ({ state }) => ({ open: state.open }),
      press: ({ api }) => api.popup.toggle('trigger-press'),
    }),
    content: slot({
      role: 'dialog',
      present: ({ state }) => state.open,
      overlay: { anchor: 'trigger', dismiss: (api) => api.popup.close('dismiss') },
    }),
    close: slot({ role: 'button', press: ({ api }) => api.popup.close('item-press') }),
  }),
})

export const {
  Root: Popover,
  Trigger: PopoverTrigger,
  Content: PopoverContent,
  Close: PopoverClose,
} = createParts(popover)

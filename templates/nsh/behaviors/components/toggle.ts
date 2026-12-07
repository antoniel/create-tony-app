import { createChange, createParts, definePrimitive, type ChangeDetails } from '..'

export interface ToggleOptions {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean, details: ChangeDetails<'press'>) => void
}

function defineToggle(name: string, role: 'checkbox' | 'switch' | 'button') {
  return definePrimitive({
    name,
    state: (options: ToggleOptions) => ({
      checked: options.checked ?? options.defaultChecked ?? false,
    }),
    sync: (options) => (options.checked === undefined ? {} : { checked: options.checked }),
    api: (context) => {
      const change = createChange<boolean, 'press'>({
        controlled: () => context.options.checked,
        notify: (checked, details) => context.options.onCheckedChange?.(checked, details),
        commit: (checked) => context.set({ checked }),
      })
      return { toggle: () => change(!context.state().checked, 'press') }
    },
    slots: (slot) => ({
      root: slot({
        role,
        // A toggle button is pressed; a checkbox or a switch is checked.
        accessibility: ({ state }) =>
          role === 'button' ? { pressed: state.checked } : { checked: state.checked },
        flags: ({ state }) => ({ checked: state.checked }),
        press: ({ api }) => api.toggle(),
      }),
      // A visual part that follows the state, such as a switch's thumb or a checkbox's mark.
      indicator: slot({ flags: ({ state }) => ({ checked: state.checked }) }),
    }),
  })
}

// Two states that a press, Enter or Space switches between.
export const checkbox = defineToggle('checkbox', 'checkbox')
export const switchToggle = defineToggle('switch', 'switch')
export const toggle = defineToggle('toggle', 'button')

export const { Root: Checkbox, Indicator: CheckboxIndicator } = createParts(checkbox)
export const { Root: Switch, Indicator: SwitchThumb } = createParts(switchToggle)
export const { Root: Toggle } = createParts(toggle)

import { Toggle } from '../behaviors/components/toggle'
import { Label, field } from './controls'

export function TogglePreview() {
  return (
    <Toggle
      style={field()}
      render={(toggle) => <Label>{toggle.checked ? 'Pinned' : 'Pin'}</Label>}
    />
  )
}

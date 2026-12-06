import { signal } from 'nsh'
import { Toggle } from 'nsh/base'
import { Label, field } from './controls'

export function TogglePreview() {
  const pressed = signal(false)
  return (
    <Toggle pressed={pressed()} style={field()} onChange={(e) => pressed.set(e.pressed)}>
      <Label>{pressed() ? 'Pinned' : 'Pin'}</Label>
    </Toggle>
  )
}

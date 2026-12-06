import { ColorArea, ColorField, ColorPicker } from 'nsh/base'
import { field } from './controls'

export function ColorPickerPreview() {
  return (
    <ColorPicker defaultValue="#d97746">
      <ColorArea panelStyle={{ height: 64 }} />
      <ColorField format="hex" accessibilityLabel="Hex color" style={field()} />
    </ColorPicker>
  )
}

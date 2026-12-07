import { ColorArea, ColorField, ColorPicker } from 'nsh/base'
import { Brand, radius } from '../tokens'
import { field } from './controls'

export function ColorPickerPreview() {
  return (
    <ColorPicker defaultValue={Brand().accent} style={{ gap: 8 }}>
      <ColorArea style={{ height: 64 }} panelStyle={{ height: 64, borderRadius: radius.tile }} />
      <ColorField format="hex" accessibilityLabel="Hex color" style={field()} />
    </ColorPicker>
  )
}

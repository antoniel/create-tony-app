import { View } from 'nsh'
import { Brand } from '../tokens'
import { Label, panel } from './controls'

export function AlertPreview() {
  return (
    <View
      role="alert"
      style={{ ...panel(), borderColor: Brand().accentSoft, backgroundColor: Brand().accentSoft }}
    >
      <Label>Changes saved</Label>
      <Label tone="muted">Your workspace is up to date.</Label>
    </View>
  )
}

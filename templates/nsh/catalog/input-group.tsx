import { View } from 'nsh'
import { Input } from 'nsh/base'
import { ring } from '../tokens'
import { Label, row, field } from './controls'

export function InputGroupPreview() {
  return (
    <View style={row}>
      <Label tone="muted">https://</Label>
      <Input
        accessibilityLabel="Website"
        placeholder="example.com"
        style={{ ...field(), flex: 1 }}
        focusVisibleStyle={ring()}
      />
    </View>
  )
}

import { View } from 'nsh'
import { Label, field } from './controls'

export function AlertPreview() {
  return (
    <View role="alert" style={{ ...field(), borderLeftWidth: 3 }}>
      <Label>Changes saved</Label>
      <Label>Your workspace is up to date.</Label>
    </View>
  )
}

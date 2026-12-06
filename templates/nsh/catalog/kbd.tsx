import { View } from 'nsh'
import { Label, field } from './controls'

export function KbdPreview() {
  return (
    <View style={{ ...field(), alignSelf: 'flex-start' }}>
      <Label>⌘ K</Label>
    </View>
  )
}

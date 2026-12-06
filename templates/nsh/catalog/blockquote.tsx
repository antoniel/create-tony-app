import { View } from 'nsh'
import { Label } from './controls'

export function BlockquotePreview() {
  return (
    <View style={{ paddingLeft: 12, borderLeftWidth: 3, borderColor: '#937459' }}>
      <Label>“Make each interaction count.”</Label>
    </View>
  )
}

import { View } from 'nsh'
import { Brand } from '../tokens'
import { Label } from './controls'

export function BlockquotePreview() {
  return (
    <View style={{ paddingLeft: 12, borderLeftWidth: 3, borderColor: Brand().accent }}>
      <Label>“Make each interaction count.”</Label>
    </View>
  )
}

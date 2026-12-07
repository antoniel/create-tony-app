import { View } from 'nsh'
import { Brand } from '../tokens'
import { Label } from './controls'

export function SeparatorPreview() {
  return (
    <View style={{ gap: 6 }}>
      <Label>Workspace</Label>
      <View style={{ height: 1, backgroundColor: Brand().divider }} />
      <Label>Activity</Label>
    </View>
  )
}

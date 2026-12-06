import { View } from 'nsh'
import { Label } from './controls'

export function SeparatorPreview() {
  return (
    <View style={{ gap: 6 }}>
      <Label>Workspace</Label>
      <View style={{ height: 1, backgroundColor: '#9d9386' }} />
      <Label>Activity</Label>
    </View>
  )
}

import { View } from 'nsh'
import { Label } from './controls'

export function BadgePreview() {
  return (
    <View
      style={{ alignSelf: 'flex-start', padding: 4, backgroundColor: '#d1e7d2', borderRadius: 5 }}
    >
      <Label>Stable</Label>
    </View>
  )
}

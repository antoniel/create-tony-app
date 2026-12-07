import { View } from 'nsh'
import { Brand, radius } from '../tokens'
import { Label, row } from './controls'

export function StatusPreview() {
  return (
    <View style={row}>
      <View
        style={{ width: 8, height: 8, borderRadius: radius.full, backgroundColor: Brand().accent }}
      />
      <Label>Online</Label>
    </View>
  )
}

import { View } from 'nsh'
import { Label, row } from './controls'

export function StatusPreview() {
  return (
    <View style={row}>
      <View style={{ width: 8, height: 8, backgroundColor: '#38754d', borderRadius: 4 }} />
      <Label>Online</Label>
    </View>
  )
}

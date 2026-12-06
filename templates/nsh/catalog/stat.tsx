import { PreviewTheme } from '../design'
import { Text, View } from 'nsh'
import { Label } from './controls'

export function StatPreview() {
  return (
    <View>
      <Label>Active projects</Label>
      <Text
        style={{ ...PreviewTheme(), fontSize: PreviewTheme().fontSize + 9, fontWeight: 'bold' }}
      >
        24
      </Text>
    </View>
  )
}

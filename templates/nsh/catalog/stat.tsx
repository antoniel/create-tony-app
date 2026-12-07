import { PreviewTheme } from '../design'
import { type } from '../tokens'
import { Text, View } from 'nsh'
import { Label } from './controls'

export function StatPreview() {
  return (
    <View>
      <Label tone="muted">Active projects</Label>
      <Text style={{ ...PreviewTheme(), ...type.title }}>24</Text>
    </View>
  )
}

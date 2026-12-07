import { View } from 'nsh'
import { Label, panel } from './controls'

export function EmptyStatePreview() {
  return (
    <View style={{ ...panel(), alignItems: 'center', padding: 24 }}>
      <Label>No projects yet</Label>
      <Label tone="muted">Create a project to see it here.</Label>
    </View>
  )
}

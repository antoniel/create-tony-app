import { View } from 'nsh'
import { Label, field } from './controls'

export function EmptyStatePreview() {
  return (
    <View style={field()}>
      <Label>No projects yet</Label>
      <Label>Create a project to see it here.</Label>
    </View>
  )
}

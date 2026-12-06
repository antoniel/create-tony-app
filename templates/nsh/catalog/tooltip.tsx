import { View } from 'nsh'
import { Label, field } from './controls'

export function TooltipPreview() {
  return (
    <View tooltip="Save the current design" style={field()}>
      <Label>Save</Label>
    </View>
  )
}

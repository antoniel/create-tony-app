import { View } from 'nsh'
import { Popover } from 'nsh/base'
import { Label, field, popup } from './controls'

export function PopoverPreview() {
  return (
    <Popover
      popupStyle={popup()}
      trigger={
        <View style={field()}>
          <Label>Details</Label>
        </View>
      }
    >
      <Label>Changes apply to this preview.</Label>
    </Popover>
  )
}

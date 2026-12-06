import { View } from 'nsh'
import { Popover } from 'nsh/base'
import { Label, field, popup } from './controls'

export function ToggleTipPreview() {
  return (
    <Popover
      popupStyle={popup()}
      trigger={
        <View style={field()}>
          <Label>About this setting</Label>
        </View>
      }
    >
      <Label>Show a hint next to the control.</Label>
    </Popover>
  )
}

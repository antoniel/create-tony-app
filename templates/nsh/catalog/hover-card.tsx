import { View } from 'nsh'
import { HoverCard } from 'nsh/base'
import { Label, field, popup } from './controls'

export function HoverCardPreview() {
  return (
    <HoverCard
      popupStyle={popup()}
      trigger={
        <View style={field()}>
          <Label>Team</Label>
        </View>
      }
    >
      <Label>Tony Studio workspace</Label>
    </HoverCard>
  )
}

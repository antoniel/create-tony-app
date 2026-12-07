import { Text, View } from 'nsh'
import { HoverCard } from 'nsh/base'
import { pill, pillStates, pillText, Label, popup } from './controls'

export function HoverCardPreview() {
  return (
    <HoverCard
      popupStyle={popup()}
      trigger={
        <View style={pill()} {...pillStates()}>
          <Text style={pillText()}>Team</Text>
        </View>
      }
    >
      <Label>Tony Studio workspace</Label>
    </HoverCard>
  )
}

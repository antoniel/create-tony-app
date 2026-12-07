import { signal, Text, View } from 'nsh'
import { Choice, ChoiceItem } from '../behaviors/components/choice'
import { Label, pill, pillStates, pillText, row, selected } from './controls'

export function SegmentedControlPreview() {
  const choices = ['Day', 'Week', 'Month']
  const active = signal(choices[0])
  return (
    <Choice
      value={active()}
      orientation="horizontal"
      onValueChange={(value) => active.set(value)}
      style={{ gap: 8 }}
    >
      <View style={row}>
        {choices.map((choice) => (
          <ChoiceItem
            value={choice}
            style={pill()}
            {...pillStates()}
            stateStyle={(item) => selected(item.checked)}
          >
            <Text style={pillText()}>{choice}</Text>
          </ChoiceItem>
        ))}
      </View>
      <Label tone="muted">{active()}</Label>
    </Choice>
  )
}

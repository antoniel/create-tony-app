import { signal, View } from 'nsh'
import { Choice, ChoiceItem } from '../behaviors/components/choice'
import { Label, row, field } from './controls'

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
            style={field()}
            stateStyle={(item) => item.checked && { backgroundColor: '#e4d4be' }}
          >
            <Label>{choice}</Label>
          </ChoiceItem>
        ))}
      </View>
      <Label>{active()}</Label>
    </Choice>
  )
}

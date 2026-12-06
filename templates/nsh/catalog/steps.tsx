import { signal, View } from 'nsh'
import { Tab, Tabs } from 'nsh/base'
import { Label, row, field } from './controls'

export function StepsPreview() {
  const choices = ['Details', 'Review', 'Publish']
  const active = signal(choices[0])
  return (
    <View style={{ gap: 8 }}>
      <Tabs style={row}>
        {choices.map((choice) => (
          <Tab
            selected={active() === choice}
            onPress={() => active.set(choice)}
            style={field()}
            selectedStyle={{ backgroundColor: '#e4d4be' }}
          >
            <Label>{choice}</Label>
          </Tab>
        ))}
      </Tabs>
      <Label>{active()}</Label>
    </View>
  )
}

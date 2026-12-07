import { Text, View } from 'nsh'
import { pill, pillStates, pillText } from './controls'

export function TooltipPreview() {
  return (
    <View tooltip="Save the current design" style={pill()} {...pillStates()}>
      <Text style={pillText()}>Save</Text>
    </View>
  )
}

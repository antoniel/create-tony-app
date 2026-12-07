import { Popover, PopoverContent, PopoverTrigger } from '../behaviors/components/popover'
import { Text } from 'nsh'
import { Label, pill, pillStates, pillText, popup } from './controls'

export function ToggleTipPreview() {
  return (
    <Popover>
      <PopoverTrigger style={pill()} {...pillStates()}>
        <Text style={pillText()}>About this setting</Text>
      </PopoverTrigger>
      <PopoverContent style={popup()}>
        <Label>Show a hint next to the control.</Label>
      </PopoverContent>
    </Popover>
  )
}

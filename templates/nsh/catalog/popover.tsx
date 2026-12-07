import { Popover, PopoverContent, PopoverTrigger } from '../behaviors/components/popover'
import { Text } from 'nsh'
import { Label, pill, pillStates, pillText, popup } from './controls'

export function PopoverPreview() {
  return (
    <Popover>
      <PopoverTrigger style={pill()} {...pillStates()}>
        <Text style={pillText()}>Details</Text>
      </PopoverTrigger>
      <PopoverContent style={popup()}>
        <Label>Changes apply to this preview.</Label>
      </PopoverContent>
    </Popover>
  )
}

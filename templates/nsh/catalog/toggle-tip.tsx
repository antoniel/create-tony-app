import { Popover, PopoverContent, PopoverTrigger } from '../behaviors/components/popover'
import { Label, field, popup } from './controls'

export function ToggleTipPreview() {
  return (
    <Popover>
      <PopoverTrigger style={field()}>
        <Label>About this setting</Label>
      </PopoverTrigger>
      <PopoverContent style={popup()}>
        <Label>Show a hint next to the control.</Label>
      </PopoverContent>
    </Popover>
  )
}

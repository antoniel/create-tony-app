import { Popover, PopoverContent, PopoverTrigger } from '../behaviors/components/popover'
import { Label, field, popup } from './controls'

export function PopoverPreview() {
  return (
    <Popover>
      <PopoverTrigger style={field()}>
        <Label>Details</Label>
      </PopoverTrigger>
      <PopoverContent style={popup()}>
        <Label>Changes apply to this preview.</Label>
      </PopoverContent>
    </Popover>
  )
}

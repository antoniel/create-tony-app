import { signal } from 'nsh'
import { Checkbox } from 'nsh/base'
import { Label, row } from './controls'

export function CheckboxPreview() {
  const checked = signal(false)
  return (
    <Checkbox
      style={row}
      checked={checked()}
      onChange={(e) => checked.set(e.checked)}
      indicator={<Label>{checked() ? '☑' : '☐'}</Label>}
    >
      <Label>Accept terms</Label>
    </Checkbox>
  )
}

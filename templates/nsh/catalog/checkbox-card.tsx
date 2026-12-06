import { signal } from 'nsh'
import { Checkbox } from 'nsh/base'
import { Label, field } from './controls'

export function CheckboxCardPreview() {
  const checked = signal(false)
  return (
    <Checkbox
      style={field()}
      checked={checked()}
      onChange={(e) => checked.set(e.checked)}
      indicator={<Label>{checked() ? '☑' : '☐'}</Label>}
    >
      <Label>Include preview</Label>
    </Checkbox>
  )
}

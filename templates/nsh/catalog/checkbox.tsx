import { Checkbox } from '../behaviors/components/toggle'
import { Label, row } from './controls'

export function CheckboxPreview() {
  return (
    <Checkbox
      style={row}
      render={(box) => (
        <>
          <Label>{box.checked ? '☑' : '☐'}</Label>
          <Label>Accept terms</Label>
        </>
      )}
    />
  )
}

import { Checkbox } from '../behaviors/components/toggle'
import { Label, field, row } from './controls'

export function CheckboxCardPreview() {
  return (
    <Checkbox
      style={[field(), row]}
      render={(box) => (
        <>
          <Label>{box.checked ? '☑' : '☐'}</Label>
          <Label>Include preview</Label>
        </>
      )}
    />
  )
}

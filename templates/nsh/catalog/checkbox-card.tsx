import { Checkbox } from '../behaviors/components/toggle'
import { Brand, ring } from '../tokens'
import { Label, Mark, field, row, selected } from './controls'

export function CheckboxCardPreview() {
  return (
    <Checkbox
      style={[field(), row]}
      stateStyle={(box) => selected(box.checked)}
      hoverStyle={{ borderColor: Brand().textQuiet }}
      focusVisibleStyle={ring()}
      render={(box) => (
        <>
          <Mark kind="box" checked={box.checked} />
          <Label>Include preview</Label>
        </>
      )}
    />
  )
}

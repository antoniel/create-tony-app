import { Checkbox } from '../behaviors/components/toggle'
import { ring } from '../tokens'
import { Label, Mark, row } from './controls'

export function CheckboxPreview() {
  return (
    <Checkbox
      style={[row, { minHeight: 44 }]}
      focusVisibleStyle={ring()}
      render={(box) => (
        <>
          <Mark kind="box" checked={box.checked} />
          <Label>Accept terms</Label>
        </>
      )}
    />
  )
}

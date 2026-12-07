import { NumberInput } from 'nsh/base'
import { Label, field } from './controls'

export function StepperInputPreview() {
  return (
    <NumberInput
      accessibilityLabel="Step"
      defaultValue={1}
      step={5}
      min={0}
      max={100}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
      controlsStyle={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
      inputStyle={{ ...field(), flex: 1 }}
      decrementButton={<Label>−</Label>}
      incrementButton={<Label>+</Label>}
    />
  )
}

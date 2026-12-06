import { NumberInput } from 'nsh/base'
import { Label, field } from './controls'

export function NumberInputPreview() {
  return (
    <NumberInput
      accessibilityLabel="Quantity"
      defaultValue={1}
      step={1}
      min={0}
      max={100}
      inputStyle={field()}
      decrementButton={<Label>−</Label>}
      incrementButton={<Label>+</Label>}
    />
  )
}

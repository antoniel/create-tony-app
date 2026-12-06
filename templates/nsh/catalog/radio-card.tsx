import { signal } from 'nsh'
import { Radio, RadioGroup } from 'nsh/base'
import { Label, field } from './controls'

export function RadioCardPreview() {
  const selected = signal('Personal')
  return (
    <RadioGroup style={{ gap: 4 }}>
      {['Personal', 'Team'].map((plan) => (
        <Radio style={field()} checked={selected() === plan} onChange={() => selected.set(plan)}>
          <Label>
            {selected() === plan ? '● ' : '○ '}
            {plan}
          </Label>
        </Radio>
      ))}
    </RadioGroup>
  )
}

import { signal } from 'nsh'
import { Radio, RadioGroup } from 'nsh/base'
import { Label, row } from './controls'

export function RadioPreview() {
  const selected = signal('Personal')
  return (
    <RadioGroup style={{ gap: 4 }}>
      {['Personal', 'Team'].map((plan) => (
        <Radio style={row} checked={selected() === plan} onChange={() => selected.set(plan)}>
          <Label>
            {selected() === plan ? '● ' : '○ '}
            {plan}
          </Label>
        </Radio>
      ))}
    </RadioGroup>
  )
}

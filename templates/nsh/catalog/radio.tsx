import { Choice, ChoiceItem } from '../behaviors/components/choice'
import { Label, row } from './controls'

export function RadioPreview() {
  return (
    <Choice defaultValue="Personal" orientation="vertical" style={{ gap: 4 }}>
      {['Personal', 'Team'].map((plan) => (
        <ChoiceItem
          value={plan}
          style={row}
          render={(item) => <Label>{(item.checked ? '● ' : '○ ') + plan}</Label>}
        />
      ))}
    </Choice>
  )
}

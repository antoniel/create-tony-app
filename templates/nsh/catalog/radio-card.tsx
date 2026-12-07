import { Choice, ChoiceItem } from '../behaviors/components/choice'
import { Label, field } from './controls'

export function RadioCardPreview() {
  return (
    <Choice defaultValue="Personal" orientation="vertical" style={{ gap: 4 }}>
      {['Personal', 'Team'].map((plan) => (
        <ChoiceItem
          value={plan}
          style={field()}
          render={(item) => <Label>{(item.checked ? '● ' : '○ ') + plan}</Label>}
        />
      ))}
    </Choice>
  )
}

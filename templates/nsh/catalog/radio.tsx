import { Choice, ChoiceItem } from '../behaviors/components/choice'
import { ring } from '../tokens'
import { Label, Mark, row } from './controls'

export function RadioPreview() {
  return (
    <Choice defaultValue="Personal" orientation="vertical">
      {['Personal', 'Team'].map((plan) => (
        <ChoiceItem
          value={plan}
          style={[row, { minHeight: 44 }]}
          focusVisibleStyle={ring()}
          render={(item) => (
            <>
              <Mark kind="dot" checked={item.checked} />
              <Label>{plan}</Label>
            </>
          )}
        />
      ))}
    </Choice>
  )
}

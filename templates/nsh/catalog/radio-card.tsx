import { Choice, ChoiceItem } from '../behaviors/components/choice'
import { Brand, ring } from '../tokens'
import { Label, Mark, field, row, selected } from './controls'

export function RadioCardPreview() {
  return (
    <Choice defaultValue="Personal" orientation="vertical" style={{ gap: 8 }}>
      {['Personal', 'Team'].map((plan) => (
        <ChoiceItem
          value={plan}
          style={[field(), row]}
          stateStyle={(item) => selected(item.checked)}
          hoverStyle={{ borderColor: Brand().textQuiet }}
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

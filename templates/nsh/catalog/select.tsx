import { signal } from 'nsh'
import { Select, SelectOption, SelectPopup, SelectTrigger } from '../behaviors/components/select'
import { ring } from '../tokens'
import { Label, field, option, optionStates, popup } from './controls'

export function SelectPreview() {
  const framework = signal('')
  return (
    <Select onValueChange={(value) => framework.set(value)}>
      <SelectTrigger
        accessibilityLabel="Framework"
        style={{
          ...field(),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
        focusVisibleStyle={ring()}
      >
        <Label tone={framework() ? undefined : 'quiet'}>
          {framework() || 'Choose a framework'}
        </Label>
        <Label tone="quiet">▾</Label>
      </SelectTrigger>
      <SelectPopup style={{ ...popup(), gap: 0, padding: 6 }}>
        {['React', 'Vue', 'NSH'].map((title) => (
          <SelectOption
            value={title}
            style={option()}
            {...optionStates()}
            render={(item) => <Label>{(item.selected ? '✓ ' : '') + title}</Label>}
          />
        ))}
      </SelectPopup>
    </Select>
  )
}

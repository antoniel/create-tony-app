import { signal } from 'nsh'
import { Select, SelectOption, SelectPopup, SelectTrigger } from '../behaviors/components/select'
import { Label, field, popup } from './controls'

export function SelectPreview() {
  const framework = signal('')
  return (
    <Select onValueChange={(value) => framework.set(value)}>
      <SelectTrigger accessibilityLabel="Framework" style={field()}>
        <Label>{framework() || 'Choose a framework'}</Label>
      </SelectTrigger>
      <SelectPopup style={popup()}>
        {['React', 'Vue', 'NSH'].map((title) => (
          <SelectOption
            value={title}
            style={{ padding: 6 }}
            render={(option) => <Label>{(option.selected ? '✓ ' : '') + title}</Label>}
          />
        ))}
      </SelectPopup>
    </Select>
  )
}

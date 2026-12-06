import { Combobox } from 'nsh/base'
import { field, popup } from './controls'

export function ComboboxPreview() {
  const items = ['React', 'Vue', 'NSH'].map((title) => ({ title, value: title }))
  return (
    <Combobox
      items={items}
      accessibilityLabel="Framework"
      placeholder="Choose a framework"
      inputStyle={field()}
      popupStyle={popup()}
      itemStyle={{ padding: 6, color: '#24211e' }}
    />
  )
}

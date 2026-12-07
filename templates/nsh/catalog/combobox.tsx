import { Combobox } from 'nsh/base'
import { Brand } from '../tokens'
import { field, option, popup } from './controls'

export function ComboboxPreview() {
  const items = ['React', 'Vue', 'NSH'].map((title) => ({ title, value: title }))
  return (
    <Combobox
      items={items}
      accessibilityLabel="Framework"
      placeholder="Choose a framework"
      inputStyle={field()}
      popupStyle={popup()}
      itemStyle={{ ...option(), color: Brand().text }}
    />
  )
}

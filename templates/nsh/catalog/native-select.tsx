import { Select } from 'nsh/base'
import { Brand } from '../tokens'
import { field, option, popup } from './controls'

export function NativeSelectPreview() {
  const items = ['React', 'Vue', 'NSH'].map((title) => ({ title, value: title }))
  return (
    <Select
      items={items}
      accessibilityLabel="Framework"
      placeholder="Choose a framework"
      style={field()}
      popupStyle={popup()}
      itemStyle={{ ...option(), color: Brand().text }}
    />
  )
}

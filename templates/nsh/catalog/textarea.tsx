import { Input } from 'nsh/base'
import { ring } from '../tokens'
import { field } from './controls'

export function TextareaPreview() {
  return (
    <Input
      multiline
      accessibilityLabel="Notes"
      placeholder="Write a note"
      style={{ ...field(), minHeight: 88 }}
      focusVisibleStyle={ring()}
    />
  )
}

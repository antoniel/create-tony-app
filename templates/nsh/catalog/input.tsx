import { Input } from 'nsh/base'
import { field } from './controls'

export function InputPreview() {
  return <Input accessibilityLabel="Name" placeholder="Type something" style={field()} />
}

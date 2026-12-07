import { View } from 'nsh'
import { Input } from 'nsh/base'
import { ring } from '../tokens'
import { Label, field } from './controls'

export function FieldPreview() {
  return (
    <View style={{ gap: 4 }}>
      <Label tone="muted">Email address</Label>
      <Input
        accessibilityLabel="Email address"
        placeholder="you@example.com"
        keyboardType="email-address"
        style={field()}
        focusVisibleStyle={ring()}
      />
    </View>
  )
}

import { View } from 'nsh'
import { Input } from 'nsh/base'
import { Label, field } from './controls'

export function FieldPreview() {
  return (
    <View style={{ gap: 4 }}>
      <Label>Email address</Label>
      <Input
        accessibilityLabel="Email address"
        placeholder="you@example.com"
        keyboardType="email-address"
        style={field()}
      />
    </View>
  )
}

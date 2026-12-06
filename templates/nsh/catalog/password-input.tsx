import { signal, View } from 'nsh'
import { Input } from 'nsh/base'
import { Action, field } from './controls'

export function PasswordInputPreview() {
  const show = signal(false)
  return (
    <View style={{ gap: 6 }}>
      <Input accessibilityLabel="Password" masked={!show()} style={field()} />
      <Action
        label={show() ? 'Hide password' : 'Show password'}
        onPress={() => show.set(!show())}
      />
    </View>
  )
}

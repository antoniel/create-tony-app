import { signal, View } from 'nsh'
import { Action } from './controls'

export function CloseButtonPreview() {
  const visible = signal(true)
  return (
    <View>
      {visible() ? (
        <Action label="Close" onPress={() => visible.set(false)} />
      ) : (
        <Action label="Show again" onPress={() => visible.set(true)} />
      )}
    </View>
  )
}

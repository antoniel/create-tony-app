import { signal, View } from 'nsh'
import { Action, row } from './controls'

export function TagPreview() {
  const visible = signal(true)
  return (
    <View style={row}>
      {visible() ? (
        <Action variant="soft" label="Design ×" onPress={() => visible.set(false)} />
      ) : (
        <Action label="Add tag" onPress={() => visible.set(true)} />
      )}
    </View>
  )
}

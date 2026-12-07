import { signal } from 'nsh'
import { Action } from './controls'

export function ButtonPreview() {
  const count = signal(0)
  return (
    <Action
      variant="primary"
      testID="run"
      label={`Run (${count()})`}
      onPress={() => count.update((value) => value + 1)}
    />
  )
}

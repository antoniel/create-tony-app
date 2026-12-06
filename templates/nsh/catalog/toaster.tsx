import { signal, View, cleanup } from 'nsh'
import { Toast } from 'nsh/base'
import { Action, Label } from './controls'

export function ToasterPreview() {
  const visible = signal(false)
  let timer: ReturnType<typeof setTimeout>
  const show = () => {
    clearTimeout(timer)
    visible.set(true)
    timer = setTimeout(() => visible.set(false), 3000)
  }
  cleanup(() => clearTimeout(timer))
  return (
    <View>
      <Action label="Show toast" onPress={show} />
      {visible() && (
        <Toast accessibilityLabel="Changes saved" onDismissRequest={() => visible.set(false)}>
          <Label>Changes saved</Label>
        </Toast>
      )}
    </View>
  )
}

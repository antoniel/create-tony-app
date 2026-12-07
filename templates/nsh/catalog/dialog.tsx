import { signal, View } from 'nsh'
import { Dialog } from 'nsh/base'
import { Action, Label, popup } from './controls'

export function DialogPreview() {
  const open = signal(false)
  return (
    <View>
      <Action label="Open dialog" onPress={() => open.set(true)} />
      <Dialog
        accessibilityLabel="Review changes"
        open={open()}
        onOpenChange={(e) => open.set(e.open)}
        style={{ ...popup(), padding: 20, width: 280 }}
      >
        <Label>Review the changes before continuing.</Label>
        <Action label="Close" onPress={() => open.set(false)} />
      </Dialog>
    </View>
  )
}

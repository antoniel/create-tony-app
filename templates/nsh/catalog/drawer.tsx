import { signal, View } from 'nsh'
import { Sheet } from 'nsh/base'
import { Action, Label, popup } from './controls'

export function DrawerPreview() {
  const open = signal(false)
  return (
    <View>
      <Action label="Open drawer" onPress={() => open.set(true)} />
      <Sheet
        side="right"
        open={open()}
        onOpenChange={(e) => open.set(e.open)}
        popupStyle={{ ...popup(), padding: 20, width: 240 }}
      >
        <Label>Settings stay in reach while you work.</Label>
        <Action label="Close" onPress={() => open.set(false)} />
      </Sheet>
    </View>
  )
}

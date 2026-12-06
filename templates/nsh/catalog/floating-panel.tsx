import { effect, keymap, signal, View } from 'nsh'
import { Dialog } from 'nsh/base'
import { Action, Label, popup } from './controls'

export function FloatingPanelPreview() {
  const open = signal(false)
  const offset = signal({ x: 0, y: 0 })
  const move = (x: number, y: number) => offset.update((p) => ({ x: p.x + x, y: p.y + y }))
  effect(() => {
    if (!open()) return
    return keymap.bind({
      'alt+left': () => move(-8, 0),
      'alt+right': () => move(8, 0),
      'alt+up': () => move(0, -8),
      'alt+down': () => move(0, 8),
    })
  })
  return (
    <View>
      <Action label="Options panel" onPress={() => open.set(true)} />
      <Dialog
        open={open()}
        onOpenChange={(e) => open.set(e.open)}
        style={{
          ...popup(),
          width: 220,
          transform: [{ translateX: offset().x }, { translateY: offset().y }],
        }}
      >
        <View
          onPanEnd={(e) => {
            if (!e.cancelled)
              offset.set({ x: offset().x + e.translation.x, y: offset().y + e.translation.y })
          }}
        >
          <Label>Move options panel</Label>
        </View>
        <Action label="Close" onPress={() => open.set(false)} />
      </Dialog>
    </View>
  )
}

import { reduceMotion, signal } from 'nsh'
import { Switch } from 'nsh/base'
import { Label, row } from './controls'

export function SwitchPreview() {
  const checked = signal(false)
  return (
    <Switch
      accessibilityLabel="Notifications"
      checked={checked()}
      onChange={(e) => checked.set(e.checked)}
      style={row}
      trackStyle={{
        width: 38,
        height: 22,
        borderRadius: 11,
        padding: 3,
        backgroundColor: checked() ? '#397655' : '#887e72',
        transitionProperty: 'backgroundColor',
        transitionDuration: reduceMotion() ? 0 : 130,
      }}
      thumbStyle={{
        backgroundColor: '#ffffff',
        width: 16,
        height: 16,
        borderRadius: 8,
        transform: [{ translateX: checked() ? 16 : 0 }],
        transitionProperty: 'transform',
        transitionDuration: reduceMotion() ? 0 : 130,
      }}
    >
      <Label>Notifications</Label>
    </Switch>
  )
}

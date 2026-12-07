import { reduceMotion, View } from 'nsh'
import { Switch, SwitchThumb } from '../behaviors/components/toggle'
import { Label, row } from './controls'

export function SwitchPreview() {
  return (
    <Switch accessibilityLabel="Notifications" style={row}>
      <SwitchThumb
        style={{ width: 38, height: 22, borderRadius: 11, padding: 3 }}
        stateStyle={(track) => ({
          backgroundColor: track.checked ? '#397655' : '#887e72',
          transitionProperty: 'backgroundColor',
          transitionDuration: duration(),
        })}
        render={(thumb) => (
          <View
            style={{
              backgroundColor: '#ffffff',
              width: 16,
              height: 16,
              borderRadius: 8,
              transform: [{ translateX: thumb.checked ? 16 : 0 }],
              transitionProperty: 'transform',
              transitionDuration: duration(),
            }}
          />
        )}
      />
      <Label>Notifications</Label>
    </Switch>
  )
}

function duration() {
  return reduceMotion() ? 0 : 130
}

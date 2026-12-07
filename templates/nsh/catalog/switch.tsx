import { reduceMotion, View } from 'nsh'
import { Switch, SwitchThumb } from '../behaviors/components/toggle'
import { Brand, radius, ring } from '../tokens'
import { Label, row } from './controls'

export function SwitchPreview() {
  return (
    <Switch
      accessibilityLabel="Notifications"
      style={[row, { minHeight: 44 }]}
      focusVisibleStyle={ring()}
    >
      <SwitchThumb
        style={{ width: 44, height: 26, borderRadius: radius.full, padding: 3 }}
        stateStyle={(track) => ({
          backgroundColor: track.checked ? Brand().primary : Brand().border,
          transitionProperty: 'backgroundColor',
          transitionDuration: duration(),
        })}
        render={(thumb) => (
          <View
            style={{
              backgroundColor: thumb.checked ? Brand().onPrimary : Brand().surface,
              width: 20,
              height: 20,
              borderRadius: radius.full,
              transform: [{ translateX: thumb.checked ? 18 : 0 }],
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
  return reduceMotion() ? 0 : 180
}

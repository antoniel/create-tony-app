import { Text } from 'nsh'
import { Toggle } from '../behaviors/components/toggle'
import { pill, pillStates, pillText, selected } from './controls'

export function TogglePreview() {
  return (
    <Toggle
      style={pill()}
      {...pillStates()}
      stateStyle={(toggle) => selected(toggle.checked)}
      render={(toggle) => <Text style={pillText()}>{toggle.checked ? 'Pinned' : 'Pin'}</Text>}
    />
  )
}

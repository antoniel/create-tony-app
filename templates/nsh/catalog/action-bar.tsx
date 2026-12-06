import { signal, View } from 'nsh'
import { Toolbar } from 'nsh/base'
import { Action, Label, row } from './controls'

export function ActionBarPreview() {
  const selected = signal(false)
  return (
    <View style={row}>
      <Action
        label={selected() ? 'Clear selection' : 'Select item'}
        onPress={() => selected.set(!selected())}
      />
      {selected() && (
        <Toolbar>
          <Label>1 selected</Label>
          <Action label="Archive" onPress={() => selected.set(false)} />
        </Toolbar>
      )}
    </View>
  )
}

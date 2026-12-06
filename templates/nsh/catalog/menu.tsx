import { signal, View } from 'nsh'
import { Menu, MenuItem } from 'nsh/base'
import { Label, field, popup } from './controls'

export function MenuPreview() {
  const last = signal('')
  return (
    <View>
      <Menu
        popupStyle={popup()}
        trigger={
          <View style={field()}>
            <Label>Actions</Label>
          </View>
        }
      >
        {['Rename', 'Duplicate'].map((action) => (
          <MenuItem onSelect={() => last.set(action)}>
            <Label>{action}</Label>
          </MenuItem>
        ))}
      </Menu>
      <Label>{last()}</Label>
    </View>
  )
}

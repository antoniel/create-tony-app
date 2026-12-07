import { signal } from 'nsh'
import { Menu, MenuItem, MenuPopup, MenuTrigger } from '../behaviors/components/menu'
import { Label, field, popup } from './controls'

export function MenuPreview() {
  const last = signal('')
  return (
    <Menu onSelect={(action) => last.set(action)}>
      <MenuTrigger style={field()}>
        <Label>Actions</Label>
      </MenuTrigger>
      <MenuPopup style={popup()}>
        {['Rename', 'Duplicate'].map((action) => (
          <MenuItem value={action} style={{ padding: 6 }}>
            <Label>{action}</Label>
          </MenuItem>
        ))}
      </MenuPopup>
      <Label>{last()}</Label>
    </Menu>
  )
}

import { signal, Text } from 'nsh'
import { Menu, MenuItem, MenuPopup, MenuTrigger } from '../behaviors/components/menu'
import { Label, option, optionStates, pill, pillStates, pillText, popup } from './controls'

export function MenuPreview() {
  const last = signal('')
  return (
    <Menu onSelect={(action) => last.set(action)}>
      <MenuTrigger style={pill()} {...pillStates()}>
        <Text style={pillText()}>Actions</Text>
      </MenuTrigger>
      <MenuPopup style={{ ...popup(), gap: 0, padding: 6 }}>
        {['Rename', 'Duplicate'].map((action) => (
          <MenuItem value={action} style={option()} {...optionStates()}>
            <Label>{action}</Label>
          </MenuItem>
        ))}
      </MenuPopup>
      <Label tone="muted">{last()}</Label>
    </Menu>
  )
}

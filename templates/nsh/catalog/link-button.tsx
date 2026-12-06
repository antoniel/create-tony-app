import { Action } from './controls'
import { navigate } from '../navigation'

export function LinkButtonPreview() {
  return <Action label="Browse components ↗" onPress={() => navigate('components')} />
}

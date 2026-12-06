import { PreviewTheme } from '../design'
import { Text } from 'nsh'

export function HeadingPreview() {
  return (
    <Text
      role="header"
      style={{ ...PreviewTheme(), fontSize: PreviewTheme().fontSize + 5, fontWeight: 'bold' }}
    >
      Workspace
    </Text>
  )
}

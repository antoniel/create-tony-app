import { PreviewTheme } from '../design'
import { Text } from 'nsh'
import { tracking } from '../tokens'

export function HeadingPreview() {
  return (
    <Text
      role="header"
      style={{
        ...PreviewTheme(),
        fontSize: size(),
        fontWeight: 600,
        letterSpacing: tracking(size()),
      }}
    >
      Workspace
    </Text>
  )
}

function size() {
  return PreviewTheme().fontSize + 8
}

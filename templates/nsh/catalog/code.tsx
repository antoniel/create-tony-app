import { PreviewTheme } from '../design'
import { Brand } from '../tokens'
import { Text } from 'nsh'

export function CodePreview() {
  return (
    <Text
      style={{
        ...PreviewTheme(),
        fontFamily: 'monospace',
        letterSpacing: 0,
        color: Brand().textMuted,
      }}
    >
      bun dev
    </Text>
  )
}

import { PreviewTheme } from '../design'
import { Text } from 'nsh'

export function CodePreview() {
  return <Text style={{ ...PreviewTheme(), fontFamily: 'monospace' }}>bun dev</Text>
}

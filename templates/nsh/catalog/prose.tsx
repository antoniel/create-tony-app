import { CodePreview } from './code'
import { HeadingPreview } from './heading'
import { View } from 'nsh'
import { Label } from './controls'

export function ProsePreview() {
  return (
    <View style={{ gap: 6 }}>
      <HeadingPreview />
      <Label>Run this command to open the component catalog.</Label>
      <CodePreview />
    </View>
  )
}

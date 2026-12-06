import { View } from 'nsh'
import { Label } from './controls'

export function TimelinePreview() {
  return (
    <View style={{ gap: 8 }}>
      {['Created · The first draft was saved.', 'Published · The design system is available.'].map(
        (item) => (
          <View style={{ paddingLeft: 8, borderLeftWidth: 2, borderColor: '#967454' }}>
            <Label>{item}</Label>
          </View>
        ),
      )}
    </View>
  )
}

import { View } from 'nsh'
import { Brand } from '../tokens'
import { Label } from './controls'

export function TimelinePreview() {
  return (
    <View style={{ gap: 8 }}>
      {['Created · The first draft was saved.', 'Published · The design system is available.'].map(
        (item) => (
          <View style={{ paddingLeft: 12, borderLeftWidth: 2, borderColor: Brand().accent }}>
            <Label>{item}</Label>
          </View>
        ),
      )}
    </View>
  )
}

import { HeadingPreview } from './heading'
import { BadgePreview } from './badge'
import { View } from 'nsh'
import { radius } from '../tokens'
import { Label, panel } from './controls'

export function CardPreview() {
  return (
    <View style={{ ...panel(), borderRadius: radius.card, padding: 20, gap: 8 }}>
      <HeadingPreview />
      <Label tone="muted">Team workspace</Label>
      <BadgePreview />
    </View>
  )
}

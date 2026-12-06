import { HeadingPreview } from './heading'
import { BadgePreview } from './badge'
import { View } from 'nsh'
import { Label, field } from './controls'

export function CardPreview() {
  return (
    <View style={field()}>
      <HeadingPreview />
      <Label>Team workspace</Label>
      <BadgePreview />
    </View>
  )
}

import { reduceMotion, View } from 'nsh'
import { Brand } from '../tokens'

export function SpinnerPreview() {
  return (
    <View
      role="progressbar"
      accessibilityLabel="Loading"
      class={reduceMotion() ? '' : 'animate-spin'}
      style={{
        width: 24,
        height: 24,
        borderWidth: 3,
        borderColor: Brand().divider,
        borderTopColor: Brand().primary,
        borderRadius: 12,
      }}
    />
  )
}

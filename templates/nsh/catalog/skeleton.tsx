import { View } from 'nsh'
import { Brand, radius } from '../tokens'

export function SkeletonPreview() {
  return (
    <View accessibilityLabel="Loading content" style={{ gap: 6 }}>
      {[132, 96, 116].map((width) => (
        <View
          style={{ width, height: 10, borderRadius: radius.full, backgroundColor: Brand().fill2 }}
        />
      ))}
    </View>
  )
}

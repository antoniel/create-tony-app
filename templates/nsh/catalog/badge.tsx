import { Text, View } from 'nsh'
import { PreviewTheme } from '../design'
import { Brand, radius, type } from '../tokens'

export function BadgePreview() {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingVertical: 4,
        paddingHorizontal: 12,
        backgroundColor: Brand().accentSoft,
        borderRadius: radius.full,
      }}
    >
      <Text
        style={{
          ...PreviewTheme(),
          ...type.caption,
          fontWeight: 600,
          color: Brand().onAccentSoft,
        }}
      >
        Stable
      </Text>
    </View>
  )
}

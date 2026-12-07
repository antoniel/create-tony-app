import { Text, View } from 'nsh'
import { PreviewTheme } from '../design'
import { Brand, radius, type } from '../tokens'

export function KbdPreview() {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderColor: Brand().border,
        borderRadius: radius.tile,
        backgroundColor: Brand().surface,
      }}
    >
      <Text style={{ ...PreviewTheme(), ...type.caption, color: Brand().textMuted }}>⌘ K</Text>
    </View>
  )
}

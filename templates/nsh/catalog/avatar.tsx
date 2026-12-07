import { Text, View } from 'nsh'
import { PreviewTheme } from '../design'
import { Brand, radius } from '../tokens'
import { row } from './controls'

export function AvatarPreview() {
  return (
    <View style={row}>
      {['TA', 'AL', 'GH'].map((initials) => (
        <View
          role="image"
          accessibilityLabel={initials}
          style={{
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: radius.full,
            backgroundColor: Brand().accentSoft,
          }}
        >
          <Text style={{ ...PreviewTheme(), color: Brand().onAccentSoft, fontWeight: 600 }}>
            {initials}
          </Text>
        </View>
      ))}
    </View>
  )
}

import { View } from 'nsh'
import { Label, row } from './controls'

export function AvatarPreview() {
  return (
    <View style={row}>
      {['TA', 'AL', 'GH'].map((initials) => (
        <View
          role="image"
          accessibilityLabel={initials}
          style={{ padding: 8, borderRadius: 20, backgroundColor: '#e5dbce' }}
        >
          <Label>{initials}</Label>
        </View>
      ))}
    </View>
  )
}

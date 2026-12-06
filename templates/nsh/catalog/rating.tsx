import { signal, View } from 'nsh'
import { Button } from 'nsh/base'
import { Label, row } from './controls'

export function RatingPreview() {
  const rating = signal(3)
  return (
    <View style={row}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Button accessibilityLabel={`Rate ${n}`} onPress={() => rating.set(n)}>
          <Label>{n <= rating() ? '★' : '☆'}</Label>
        </Button>
      ))}
    </View>
  )
}

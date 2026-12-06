import { signal } from 'nsh'
import { Button } from 'nsh/base'
import { Label, field } from './controls'

export function IconButtonPreview() {
  const liked = signal(false)
  return (
    <Button accessibilityLabel="Favorite" style={field()} onPress={() => liked.set(!liked())}>
      <Label>{liked() ? '★' : '☆'}</Label>
    </Button>
  )
}

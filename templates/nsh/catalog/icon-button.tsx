import { signal } from 'nsh'
import { Button } from 'nsh/base'
import { Label, pill, pillStates } from './controls'

export function IconButtonPreview() {
  const liked = signal(false)
  return (
    <Button
      accessibilityLabel="Favorite"
      style={{ ...pill(), width: 44, paddingHorizontal: 0 }}
      {...pillStates()}
      onPress={() => liked.set(!liked())}
    >
      <Label>{liked() ? '★' : '☆'}</Label>
    </Button>
  )
}

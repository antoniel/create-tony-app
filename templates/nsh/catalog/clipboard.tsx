import { signal, Clipboard } from 'nsh'
import { Action } from './controls'

export function ClipboardPreview() {
  const message = signal('Copy command')
  return (
    <Action
      label={message()}
      onPress={() => {
        void Clipboard.writeText('bun dev')
          .then(() => message.set('Copied'))
          .catch(() => message.set('Copy failed'))
      }}
    />
  )
}

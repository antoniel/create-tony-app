import { signal, View, Picker } from 'nsh'
import { Action, Label } from './controls'

export function FileUploadPreview() {
  const files = signal<File[]>([])
  const error = signal('')
  const pick = async () => {
    try {
      const selected = await Picker.pickFiles({ multiple: true })
      files.set([...files(), ...selected.flatMap((item) => (item.file ? [item.file] : []))])
      error.set('')
    } catch {
      error.set('Could not open files.')
    }
  }
  return (
    <View style={{ gap: 6 }}>
      <Action label="Choose files" onPress={pick} />
      <Each of={files()}>
        {(file) => (
          <Action
            variant="soft"
            label={'Remove ' + file().name}
            onPress={() => files.set(files().filter((f) => f !== file()))}
          />
        )}
      </Each>
      <Label tone="muted">{error()}</Label>
    </View>
  )
}

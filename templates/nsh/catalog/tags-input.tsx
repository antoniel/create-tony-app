import { signal, View } from 'nsh'
import { Input } from 'nsh/base'
import { Action, field } from './controls'

export function TagsInputPreview() {
  const tags = signal(['Design'])
  const draft = signal('')
  const add = () => {
    const tag = draft().trim()
    if (tag && !tags().includes(tag)) tags.set([...tags(), tag])
    draft.set('')
  }
  return (
    <View style={{ gap: 6 }}>
      <Input
        value={draft()}
        placeholder="Add tag"
        style={field()}
        onChange={(e) => draft.set(e.value)}
        onSubmit={add}
      />
      <Action label="Add" onPress={add} />
      <Each of={tags()}>
        {(tag) => (
          <Action
            label={tag() + ' ×'}
            onPress={() => tags.set(tags().filter((value) => value !== tag()))}
          />
        )}
      </Each>
    </View>
  )
}

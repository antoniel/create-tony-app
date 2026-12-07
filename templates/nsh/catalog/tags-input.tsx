import { signal, View } from 'nsh'
import { Input } from 'nsh/base'
import { ring } from '../tokens'
import { Action, field, row } from './controls'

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
        focusVisibleStyle={ring()}
        onChange={(e) => draft.set(e.value)}
        onSubmit={add}
      />
      <Action variant="primary" label="Add" onPress={add} />
      <View style={row}>
        <Each of={tags()}>
          {(tag) => (
            <Action
              variant="soft"
              label={tag() + ' ×'}
              onPress={() => tags.set(tags().filter((value) => value !== tag()))}
            />
          )}
        </Each>
      </View>
    </View>
  )
}

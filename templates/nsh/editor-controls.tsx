import { effect, signal, Text, View } from 'nsh'
import { Button, Input } from 'nsh/base'
import { isHex } from './design'
import { ink, muted, surface } from './preview'
const background = '#181511'
const row = { flexDirection: 'row', alignItems: 'center', gap: 8 } as const

export function ColorControl(props: {
  label: string
  color: string
  onApply: (color: string) => void
}) {
  const draft = signal(props.color)
  const apply = () => {
    if (isHex(draft())) props.onApply(draft())
  }
  effect(() => draft.set(props.color))
  return (
    <View style={{ gap: 5 }}>
      <Caption>{props.label}</Caption>
      <View style={row}>
        <View style={{ width: 22, height: 22, borderRadius: 5, backgroundColor: props.color }} />
        <Input
          accessibilityLabel={props.label}
          value={draft()}
          onChange={(event) => draft.set(event.value)}
          onSubmit={apply}
          onBlur={apply}
          maxLength={7}
          autoCapitalize="none"
          autoCorrect={false}
          style={{
            flex: 1,
            color: ink,
            backgroundColor: background,
            borderRadius: 7,
            padding: 8,
            minWidth: 84,
          }}
        />
        <Control
          label="Apply"
          disabled={!isHex(draft()) || draft() === props.color}
          onPress={apply}
        />
      </View>
    </View>
  )
}

export function Stepper(props: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <View style={{ gap: 5 }}>
      <Caption>{props.label}</Caption>
      <View style={row}>
        <Control
          label={`− ${props.label}`}
          disabled={props.value === props.min}
          onPress={() => props.onChange(props.value - 1)}
        />
        <Text style={{ color: ink, minWidth: 24, textAlign: 'center' }}>{props.value}</Text>
        <Control
          label={`+ ${props.label}`}
          disabled={props.value === props.max}
          onPress={() => props.onChange(props.value + 1)}
        />
      </View>
    </View>
  )
}

export function Caption(props: { children: string }) {
  return <Text style={{ color: muted, fontSize: 12, fontWeight: 600 }}>{props.children}</Text>
}

export function Control(props: {
  label: string
  onPress: () => void
  disabled?: boolean
  selected?: boolean
  testID?: string
}) {
  return (
    <Button
      testID={props.testID}
      onPress={props.onPress}
      disabled={props.disabled}
      selected={props.selected}
      style={{
        paddingVertical: 9,
        paddingHorizontal: 10,
        backgroundColor: props.selected ? '#4b3326' : surface,
        borderRadius: 8,
        opacity: props.disabled ? 0.45 : 1,
      }}
      activeStyle={{ opacity: 0.65 }}
    >
      <Text style={{ color: ink, fontSize: 13 }}>{props.label}</Text>
    </Button>
  )
}

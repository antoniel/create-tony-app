import { effect, signal, Text, View } from 'nsh'
import { Button, Input } from 'nsh/base'
import { isHex } from './design'
import { Brand, fonts, quick, radius, ring, type } from './tokens'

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
    <View style={{ gap: 6 }}>
      <Caption>{props.label}</Caption>
      <View style={row}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: Brand().divider,
            backgroundColor: props.color,
          }}
        />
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
            minWidth: 84,
            minHeight: 36,
            paddingVertical: 6,
            paddingHorizontal: 12,
            fontFamily: fonts.sans,
            fontSize: 14,
            color: Brand().text,
            backgroundColor: Brand().fill1,
            borderRadius: radius.tile,
          }}
          focusVisibleStyle={ring()}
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
    <View style={{ gap: 6 }}>
      <Caption>{props.label}</Caption>
      <View style={row}>
        <Control
          label={`− ${props.label}`}
          disabled={props.value === props.min}
          onPress={() => props.onChange(props.value - 1)}
        />
        <Text
          style={{
            fontFamily: fonts.sans,
            color: Brand().text,
            minWidth: 24,
            textAlign: 'center',
          }}
        >
          {props.value}
        </Text>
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
  return (
    <Text
      style={{ ...type.caption, fontFamily: fonts.sans, fontWeight: 500, color: Brand().textQuiet }}
    >
      {props.children}
    </Text>
  )
}

// A control of the Studio. `outline` is a pill with a line; `quiet` has no line, for long lists.
export function Control(props: {
  label: string
  onPress: () => void
  disabled?: boolean
  selected?: boolean
  quiet?: boolean
  testID?: string
}) {
  const fill = () => {
    if (props.selected) return Brand().accentSoft
    return props.quiet ? 'transparent' : Brand().surface
  }
  const line = () => {
    if (props.selected) return Brand().accentSoftStrong
    return props.quiet ? 'transparent' : Brand().border
  }
  return (
    <Button
      testID={props.testID}
      onPress={props.onPress}
      disabled={props.disabled}
      selected={props.selected}
      style={{
        minHeight: 36,
        paddingVertical: 6,
        paddingHorizontal: 14,
        alignSelf: 'flex-start',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: radius.full,
        borderColor: line(),
        backgroundColor: fill(),
        ...quick(),
      }}
      hoverStyle={{ backgroundColor: props.selected ? Brand().accentSoftStrong : Brand().fill1 }}
      activeStyle={{ backgroundColor: Brand().fill2, transform: [{ scale: 0.97 }] }}
      focusVisibleStyle={ring()}
      disabledStyle={{ opacity: 0.4 }}
    >
      <Text
        style={{
          fontFamily: fonts.sans,
          fontSize: 14,
          fontWeight: 500,
          letterSpacing: -0.28,
          color: props.quiet && !props.selected ? Brand().textMuted : Brand().text,
        }}
      >
        {props.label}
      </Text>
    </Button>
  )
}

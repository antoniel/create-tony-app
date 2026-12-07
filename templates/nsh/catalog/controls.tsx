import { Text, View } from 'nsh'
import { Button } from 'nsh/base'
import type { JSX } from 'nsh/types'
import { PreviewTheme, PreviewAppearance } from '../design'
import { Brand, quick, radius, ring, shadow, type Palette } from '../tokens'

export type Variant = 'primary' | 'outline' | 'soft'
export const row = { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const

// Every action is a pill. `primary` is the one main action of a view.
export function Action(props: {
  label: string
  onPress: () => void
  testID?: string
  variant?: Variant
}) {
  return (
    <Button
      style={pill(props.variant)}
      {...pillStates(props.variant)}
      onPress={props.onPress}
      testID={props.testID}
    >
      <Text style={pillText(props.variant)}>{props.label}</Text>
    </Button>
  )
}

export function Label(props: { children: JSX.Element; tone?: 'muted' | 'quiet' }) {
  return <Text style={{ ...PreviewTheme(), ...tone(props.tone) }}>{props.children}</Text>
}

// The rest look of a pill.
export function pill(variant: Variant = 'outline') {
  const look = pillLook(variant, Brand())
  return {
    minHeight: variant === 'soft' ? 36 : 44,
    paddingHorizontal: variant === 'soft' ? 14 : 20,
    paddingVertical: 8,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.full,
    borderColor: look.line,
    backgroundColor: look.rest,
    ...quick(),
  } as const
}

// The hover, pressed and keyboard-focus looks of a pill. Spread them on the element.
export function pillStates(variant: Variant = 'outline') {
  const look = pillLook(variant, Brand())
  return {
    hoverStyle: { backgroundColor: look.hover },
    activeStyle: { backgroundColor: look.pressed, transform: [{ scale: 0.97 }] },
    focusVisibleStyle: ring(),
    disabledStyle: { opacity: 0.4 },
  }
}

export function pillText(variant: Variant = 'outline') {
  const theme = PreviewTheme()
  return {
    ...theme,
    fontWeight: 600,
    color: variant === 'outline' ? theme.color : pillLook(variant, Brand()).text,
  } as const
}

// The look of a selected piece: a tab, a segment, a pressed toggle, a picked card.
export function selected(on: boolean) {
  return on && { backgroundColor: Brand().accentSoft, borderColor: Brand().accentSoftStrong }
}

// An input, or a trigger that looks like one.
export function field() {
  const custom = PreviewAppearance()
  return {
    ...PreviewTheme(),
    minWidth: 46,
    minHeight: 44,
    padding: custom.padding ?? 12,
    borderWidth: 1,
    borderColor: Brand().border,
    borderRadius: custom.radius ?? radius.tile,
    backgroundColor: custom.background ?? Brand().surface,
  }
}

// A static surface that groups content: a card, an alert, an empty state.
export function panel() {
  const custom = PreviewAppearance()
  return {
    padding: custom.padding ?? 16,
    gap: 4,
    borderWidth: 1,
    borderColor: Brand().divider,
    borderRadius: custom.radius ?? radius.panel,
    backgroundColor: custom.background ?? Brand().surface,
  }
}

// A floating surface: a menu, a popover, a dialog.
export function popup() {
  const custom = PreviewAppearance()
  return {
    backgroundColor: custom.background ?? Brand().surface,
    padding: custom.padding ?? 12,
    gap: 8,
    borderRadius: custom.radius ?? radius.panel,
    boxShadow: shadow,
  }
}

// One row of a floating list: a menu item, an option.
export function option() {
  return { paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.tile } as const
}

export function optionStates() {
  return { hoverStyle: { backgroundColor: Brand().fill1 }, focusVisibleStyle: ring() }
}

// The mark of a checkbox (`box`) or of a radio (`dot`).
export function Mark(props: { checked: boolean; kind: 'box' | 'dot' }) {
  return (
    <View
      style={{
        width: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: props.kind === 'dot' ? radius.full : 6,
        borderColor: props.checked ? Brand().primary : Brand().border,
        backgroundColor: props.checked ? Brand().primary : Brand().surface,
        ...quick(),
      }}
    >
      {props.checked && (
        <Text style={{ color: Brand().onPrimary, fontSize: 12, fontWeight: 600 }}>
          {props.kind === 'dot' ? '●' : '✓'}
        </Text>
      )}
    </View>
  )
}

function tone(name?: 'muted' | 'quiet') {
  if (name === 'muted') return { color: Brand().textMuted }
  if (name === 'quiet') return { color: Brand().textQuiet }
  return undefined
}

function pillLook(variant: Variant, brand: Palette) {
  if (variant === 'primary')
    return {
      rest: brand.primary,
      hover: brand.primaryHover,
      pressed: brand.primaryPressed,
      line: brand.primary,
      text: brand.onPrimary,
    }
  if (variant === 'soft')
    return {
      rest: brand.accentSoft,
      hover: brand.accentSoftStrong,
      pressed: brand.accentSoftStrong,
      line: brand.accentSoft,
      text: brand.onAccentSoft,
    }
  return {
    rest: brand.surface,
    hover: brand.fill1,
    pressed: brand.fill2,
    line: brand.border,
    text: brand.text,
  }
}

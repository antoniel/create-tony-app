import { Text } from 'nsh'
import { Button } from 'nsh/base'
import type { JSX } from 'nsh/types'
import { PreviewTheme, PreviewAppearance } from '../design'

export const row = { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const

export function Action(props: { label: string; onPress: () => void; testID?: string }) {
  return (
    <Button
      style={field()}
      activeStyle={{ opacity: 0.65 }}
      onPress={props.onPress}
      testID={props.testID}
    >
      <Label>{props.label}</Label>
    </Button>
  )
}

export function Label(props: { children: JSX.Element }) {
  return <Text style={PreviewTheme()}>{props.children}</Text>
}

export function field() {
  const custom = PreviewAppearance()
  return {
    ...PreviewTheme(),
    minWidth: 46,
    padding: custom.padding ?? 8,
    borderWidth: 1,
    borderColor: '#a59e93',
    borderRadius: custom.radius ?? 6,
    backgroundColor: custom.background,
  }
}

export function popup() {
  const custom = PreviewAppearance()
  return {
    backgroundColor: custom.background ?? '#fffaf1',
    padding: custom.padding ?? 12,
    gap: 8,
    borderRadius: custom.radius ?? 8,
  }
}

import { cleanup, computed, context, effect, keymap, Overlay, signal, untracked, View } from 'nsh'
import type {
  AccessibilityRole,
  AccessibilityState,
  Align,
  JSX,
  Placement,
  StyleProp,
  ViewRef,
  ViewStyle,
} from 'nsh/types'

// A part that is on screen: one rendered slot of a primitive.
export interface Part {
  key: string
  textValue: string
  disabled: () => boolean
  ref: () => ViewRef | undefined
  focus: () => void
}

// What a primitive's `api` works with: its options, its state and its parts.
export interface PrimitiveContext<Options, State> {
  options: Options
  state: () => State
  set: (patch: Partial<State>) => void
  parts: (slot: string) => Part[]
}

export interface SlotContext<State, Api> {
  state: State
  api: Api
  part: Part
}

export type Flags = Record<string, boolean>

// The behavior of one kind of part. Every field is optional; a slot with none is a plain view.
export interface Slot<State, Api> {
  role?: AccessibilityRole
  // What assistive technologies hear about the part.
  accessibility?: (context: SlotContext<State, Api>) => AccessibilityState
  // Named booleans for `stateStyle` and `render`, as `data-*` attributes are on the web.
  flags?: (context: SlotContext<State, Api>) => Flags
  // Whether Tab stops at the part. Default: parts with `press` or `keys` do.
  tabStop?: (context: SlotContext<State, Api>) => boolean
  press?: (context: SlotContext<State, Api>) => void
  // Keystrokes (as `keymap` names them) that work while the part has the focus.
  keys?: (context: SlotContext<State, Api>) => Record<string, () => void>
  focus?: (context: SlotContext<State, Api>) => void
  blur?: (context: SlotContext<State, Api>) => void
  // Takes the focus when this becomes true, for example the first item of a menu that opened.
  autoFocus?: (context: SlotContext<State, Api>) => boolean
  // The part is rendered only while this is true.
  present?: (context: SlotContext<State, Api>) => boolean
  // Renders the part on top of the page, against the part of `anchor`.
  overlay?: {
    anchor: string
    placement?: Placement
    align?: Align
    offset?: number
    dismiss: (api: Api) => void
  }
}

export interface PartProps {
  // Identifies the part among those of its slot, such as a tab's value.
  value?: string
  // The text that typeahead matches. Default: `value`.
  textValue?: string
  disabled?: boolean
  testID?: string
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
  stateStyle?: (flags: Flags) => StyleProp<ViewStyle>
  // Styles that the platform applies with no script: pointer over, press in progress, keyboard focus.
  hoverStyle?: StyleProp<ViewStyle>
  activeStyle?: StyleProp<ViewStyle>
  focusVisibleStyle?: StyleProp<ViewStyle>
  children?: JSX.Element
  // Content that depends on the part's flags. It replaces `children`.
  render?: (flags: Flags) => JSX.Element
}

interface Instance<Options, State, Api> {
  context: PrimitiveContext<Options, State>
  api: Api
  register: (slot: string, part: Part) => () => void
}

export interface Primitive<Options, State, Api, Slots> {
  name: string
  create: (options: Options) => Instance<Options, State, Api>
  slots: Slots
  // The nearest instance: for a component inside the root that needs the state or the api.
  use: () => { state: () => State; api: Api }
  scope: ReturnType<typeof context<Instance<Options, State, Api> | null>>
}

type PartComponents<Options, Slots> = {
  [Name in keyof Slots as Capitalize<Name & string>]: (
    props: Name extends 'root' ? Options & PartProps : PartProps,
  ) => JSX.Element
}

// Makes one NSH component per slot. `Root` creates the state the other parts share.
export function createParts<Options, State, Api, Slots extends Record<string, Slot<State, Api>>>(
  primitive: Primitive<Options, State, Api, Slots>,
) {
  const entries = Object.entries(primitive.slots).map(([name, slot]) => {
    const exported = name.charAt(0).toUpperCase() + name.slice(1)
    const Root = (props: Options & PartProps) => {
      const instance = primitive.create(props)
      return (
        <primitive.scope.Provider value={instance}>
          <PartView instance={instance} name={name} slot={slot} props={props} />
        </primitive.scope.Provider>
      )
    }
    const Other = (props: PartProps) => {
      const instance = primitive.scope()
      if (!instance) throw new Error(`<${exported}> must be inside the ${primitive.name} root`)
      return <PartView instance={instance} name={name} slot={slot} props={props} />
    }
    return [exported, name === 'root' ? Root : Other]
  })

  // SAFETY: `entries` has exactly one component per slot, named as the mapped type names it.
  return Object.fromEntries(entries) as PartComponents<Options, Slots>
}

export function definePrimitive<
  Options,
  State,
  Api,
  Slots extends { root: Slot<State, Api> } & Record<string, Slot<State, Api>>,
>(definition: {
  name: string
  state: (options: Options) => State
  // Copies the options a parent controls into the state, whenever they change.
  sync?: (options: Options) => Partial<State>
  api: (context: PrimitiveContext<Options, State>) => Api
  // `slot` only gives each definition its types: `slots: (slot) => ({ root: slot({ ... }) })`.
  slots: (slot: (definition: Slot<State, Api>) => Slot<State, Api>) => Slots
}): Primitive<Options, State, Api, Slots> {
  const scope = context<Instance<Options, State, Api> | null>(null)

  function create(options: Options): Instance<Options, State, Api> {
    const state = signal(untracked(() => definition.state(options)))
    const registry = signal<Record<string, Part[]>>({})
    const set = (patch: Partial<State>) => state.set({ ...untracked(state), ...patch })
    const primitiveContext: PrimitiveContext<Options, State> = {
      options,
      state,
      set,
      parts: (slot) => registry()[slot] ?? [],
    }
    const sync = definition.sync
    if (sync) effect(() => set(sync(options)))

    return {
      context: primitiveContext,
      api: definition.api(primitiveContext),
      register(slot, part) {
        registry.update((parts) => ({ ...parts, [slot]: [...(parts[slot] ?? []), part] }))
        return () =>
          registry.update((parts) => ({
            ...parts,
            [slot]: (parts[slot] ?? []).filter((other) => other !== part),
          }))
      },
    }
  }

  function use() {
    const instance = scope()
    if (!instance) throw new Error(`<${definition.name}> parts must be inside its root`)
    return { state: instance.context.state, api: instance.api }
  }

  return { name: definition.name, create, slots: definition.slots((slot) => slot), use, scope }
}

function PartView<Options, State, Api>(input: {
  instance: Instance<Options, State, Api>
  name: string
  slot: Slot<State, Api>
  props: PartProps
}) {
  const { instance, name, slot, props } = input
  let view: ViewRef | undefined
  let unbind: (() => void) | undefined

  const part: Part = {
    key: untracked(() => props.value) ?? name,
    textValue: untracked(() => props.textValue ?? props.value) ?? '',
    disabled: () => props.disabled === true,
    ref: () => view,
    focus: () => view?.focus(),
  }
  const current = (): SlotContext<State, Api> => ({
    state: instance.context.state(),
    api: instance.api,
    part,
  })
  const flags = computed(() => slot.flags?.(current()) ?? {})
  const interactive = slot.press !== undefined || slot.keys !== undefined
  const tabStop = () => !part.disabled() && (slot.tabStop ? slot.tabStop(current()) : interactive)

  const release = () => {
    unbind?.()
    unbind = undefined
  }
  const bind = () => {
    release()
    const keys = slot.keys
    if (!keys) return
    const handlers: Record<string, () => void> = {}
    // Each press reads the handlers again, so they act on the state of that moment.
    for (const keystroke of Object.keys(untracked(() => keys(current())))) {
      handlers[keystroke] = () => untracked(() => keys(current()))[keystroke]?.()
    }
    unbind = keymap.bind(handlers)
  }

  const press = () => {
    if (part.disabled()) return
    // A press gives the part the focus first, so its keys work from here on every platform.
    view?.focus()
    untracked(() => slot.press?.(current()))
  }

  cleanup(instance.register(name, part))
  cleanup(release)
  effect(() => {
    if (!slot.autoFocus?.(current())) return
    // Decide again once the parts that render in this turn are all registered.
    queueMicrotask(() => {
      if (untracked(() => slot.autoFocus?.(current()))) view?.focus()
    })
  })

  const content = () => (
    <View
      ref={(ref) => (view = ref)}
      testID={props.testID}
      role={slot.role}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ ...slot.accessibility?.(current()), disabled: part.disabled() }}
      focusable={tabStop()}
      style={[props.style, props.stateStyle?.(flags())]}
      hoverStyle={props.hoverStyle}
      activeStyle={props.activeStyle}
      focusVisibleStyle={props.focusVisibleStyle}
      onPress={slot.press ? press : undefined}
      onFocus={() => {
        bind()
        untracked(() => slot.focus?.(current()))
      }}
      onBlur={() => {
        release()
        untracked(() => slot.blur?.(current()))
      }}
    >
      {props.render ? props.render(flags()) : props.children}
    </View>
  )

  const overlay = slot.overlay
  const present = () => (slot.present ? slot.present(current()) : true)
  if (overlay) {
    return (
      <If when={present()}>
        <Overlay
          anchor={instance.context.parts(overlay.anchor)[0]?.ref() ?? null}
          placement={overlay.placement ?? 'bottom'}
          align={overlay.align ?? 'start'}
          offset={overlay.offset ?? 4}
          onPressOutside={() => overlay.dismiss(instance.api)}
          onCancel={() => overlay.dismiss(instance.api)}
        >
          {content()}
        </Overlay>
      </If>
    )
  }
  return slot.present ? <If when={present()}>{content()}</If> : content()
}

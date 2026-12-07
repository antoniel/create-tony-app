import {
  cleanup,
  effect,
  Clipboard,
  host,
  keymap,
  Picker,
  platform,
  Scroll,
  signal,
  Storage,
  Text,
  UrlScheme,
  View,
  windowSize,
} from 'nsh'
import { Input, Select } from 'nsh/base'
import { CatalogPage, Preview } from './preview'
import { ColorControl, Control, Caption, Stepper } from './editor-controls'
import { Board } from './board'
import { row } from './catalog/controls'
import { Brand, fonts, setBrand, radius, ring, shadow, type } from './tokens'
import {
  commit,
  fontChoices,
  initialAppearance,
  initialDocument,
  isFont,
  loadDesign,
  parseDocument,
  redo,
  storageKey,
  undo,
  type Appearance,
  type History,
  type StudioDocument,
} from './design'
import { isComponent, levels, nameOf, nodeIds, nodes, type NodeId } from './registry'
import { navigate, route, routeFrom } from './navigation'

const tabs = ['Canvas', 'Layers', 'Inspector'] as const
export function NativeStudio() {
  const history = signal<History<StudioDocument>>({
    past: [],
    present: initialDocument,
    future: [],
  })
  const design = () => history().present
  const ready = signal(false)
  const status = signal('')
  const selected = signal<NodeId>('button')
  const tab = signal<(typeof tabs)[number]>('Canvas')
  const isolated = signal(false)
  let reveal: ((id: NodeId) => void) | undefined
  let active = true
  cleanup(() => {
    active = false
  })
  cleanup(UrlScheme.on('change', (e) => route.set(routeFrom(e.url))))
  void loadDesign()
    .then((present) => {
      if (active) history.set({ past: [], present, future: [] })
    })
    .catch(() => status.set('Could not load the saved design.'))
    .finally(() => ready.set(true))

  const save = (next: History<StudioDocument>) => {
    if (!ready() || next === history()) return
    history.set(next)
    void Storage.setItem(storageKey, JSON.stringify(next.present)).catch(() =>
      status.set('Could not save the design.'),
    )
  }
  const edit = (next: StudioDocument) => save(commit(history(), next))
  const select = (id: NodeId) => {
    selected.set(id)
    if (!wide()) tab.set('Inspector')
  }
  const toggleHidden = (id: NodeId) => {
    const hidden = design().hidden
    edit({
      ...design(),
      hidden: hidden.includes(id) ? hidden.filter((x) => x !== id) : [...hidden, id],
    })
  }
  const exportDesign = async () => {
    const json = JSON.stringify(design(), null, 2)
    try {
      if (platform.os === 'web' && host.available()) {
        await host.call('studio.download', json)
        status.set('Exported design-defaults.json.')
      } else {
        await Clipboard.writeText(json)
        status.set('Design copied. Paste it into design-defaults.json.')
      }
    } catch {
      status.set('Could not export the design.')
    }
  }
  const importDesign = async () => {
    try {
      const [picked] = await Picker.pickFiles({
        filters: [{ name: 'Design backup', extensions: ['json'] }],
      })
      if (picked?.file) {
        edit(parseDocument(await picked.file.text()))
        status.set('Design imported.')
      }
    } catch {
      status.set('Could not import this design backup.')
    }
  }
  keymap.bind({ 'mod+z': () => save(undo(history())), 'mod+shift+z': () => save(redo(history())) })
  effect(() => {
    if (isolated()) return keymap.bind('escape', () => isolated.set(false))
  })
  effect(() => setBrand(design().seed, design().accent))
  const brand = Brand
  return (
    <View
      class="pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      style={{ flex: 1, backgroundColor: brand().fill1 }}
    >
      {() => {
        const page = route()
        if (page !== 'studio') return <CatalogPage page={page} design={design()} />
        return (
          <View style={{ flex: 1 }}>
            <View
              style={{
                ...row,
                paddingVertical: 12,
                paddingHorizontal: 16,
                backgroundColor: brand().surface,
                borderBottomWidth: 1,
                borderColor: brand().divider,
              }}
            >
              <Text
                role="header"
                accessibilityLabel="Tony Studio"
                style={{
                  ...type.heading,
                  fontFamily: fonts.sans,
                  fontWeight: 600,
                  color: brand().text,
                  flexGrow: 1,
                }}
              >
                Tony{' '}
                <Text style={{ fontFamily: fonts.serif, fontStyle: 'italic', fontWeight: 500 }}>
                  Studio
                </Text>
              </Text>
              <Control label="Gallery" onPress={() => navigate('components')} />
              <Control
                label="Undo"
                disabled={!history().past.length}
                onPress={() => save(undo(history()))}
              />
              <Control
                label="Redo"
                disabled={!history().future.length}
                onPress={() => save(redo(history()))}
              />
              <Control label="Export design" disabled={!ready()} onPress={exportDesign} />
              <Control label="Import design" disabled={!ready()} onPress={importDesign} />
            </View>
            {!wide() && (
              <View style={{ ...row, padding: 8, backgroundColor: brand().surface }}>
                {tabs.map((name) => (
                  <Control label={name} selected={tab() === name} onPress={() => tab.set(name)} />
                ))}
              </View>
            )}
            <View style={{ flex: 1, flexDirection: 'row' }}>
              {(wide() || tab() === 'Layers') && (
                <View
                  style={
                    wide()
                      ? { width: 232, borderRightWidth: 1, borderColor: brand().divider }
                      : { flex: 1 }
                  }
                >
                  <Layers
                    selected={selected()}
                    hidden={design().hidden}
                    onSelect={(id) => {
                      select(id)
                      reveal?.(id)
                    }}
                    onToggle={toggleHidden}
                  />
                </View>
              )}
              {(wide() || tab() === 'Canvas') &&
                (isolated() ? (
                  <Scroll style={{ flex: 1 }} contentStyle={{ padding: 18, gap: 14 }}>
                    <Control label="Back to canvas" onPress={() => isolated.set(false)} />
                    <Text style={{ ...type.heading, fontFamily: fonts.sans, color: brand().text }}>
                      {nameOf(selected())}
                    </Text>
                    <Preview id={selected()} design={design()} />
                  </Scroll>
                ) : (
                  <Board
                    design={design()}
                    selected={selected()}
                    onSelect={select}
                    onReady={(fn) => {
                      reveal = fn
                    }}
                    onArrange={() => edit({ ...design(), positions: {} })}
                    onMove={(id, position) =>
                      edit({ ...design(), positions: { ...design().positions, [id]: position } })
                    }
                  />
                ))}
              {(wide() || tab() === 'Inspector') && ready() && (
                <View
                  style={
                    wide()
                      ? { width: 280, borderLeftWidth: 1, borderColor: brand().divider }
                      : { flex: 1 }
                  }
                >
                  <Inspector
                    selected={selected()}
                    design={design()}
                    edit={edit}
                    onFocus={() => {
                      isolated.set(true)
                      tab.set('Canvas')
                    }}
                  />
                </View>
              )}
            </View>
          </View>
        )
      }}
      {status() ? (
        <Text
          role="alert"
          style={{
            ...type.caption,
            fontFamily: fonts.sans,
            color: brand().textMuted,
            backgroundColor: brand().surface,
            paddingVertical: 8,
            paddingHorizontal: 16,
          }}
        >
          {status()}
        </Text>
      ) : null}
    </View>
  )
}

function Layers(props: {
  selected: NodeId
  hidden: string[]
  onSelect: (id: NodeId) => void
  onToggle: (id: NodeId) => void
}) {
  const search = signal('')
  const collapsed = signal<string[]>([])
  return (
    <Scroll
      style={{ flex: 1, backgroundColor: Brand().surface }}
      contentStyle={{ padding: 12, gap: 12 }}
    >
      <Caption>Layers</Caption>
      <Input
        style={inputStyle()}
        focusVisibleStyle={ring()}
        accessibilityLabel="Search layers"
        placeholder="Search layers"
        value={search()}
        onChange={(e) => search.set(e.value)}
      />
      {levels.map((level) => (
        <View style={{ gap: 4 }}>
          <Caption>{level}</Caption>
          {[
            ...new Set(
              nodeIds.filter((id) => nodes[id].level === level).map((id) => nodes[id].cluster),
            ),
          ].map((cluster) => {
            const key = level + '/' + cluster
            const members = () =>
              nodeIds.filter(
                (id) =>
                  nodes[id].level === level &&
                  nodes[id].cluster === cluster &&
                  nameOf(id).toLowerCase().includes(search().trim().toLowerCase()),
              )
            return (
              <View>
                {members().length > 0 && (
                  <View>
                    <Control
                      quiet
                      label={cluster}
                      onPress={() =>
                        collapsed.set(
                          collapsed().includes(key)
                            ? collapsed().filter((k) => k !== key)
                            : [...collapsed(), key],
                        )
                      }
                    />
                    {(!collapsed().includes(key) || !!search()) && (
                      <Each of={members()}>
                        {(item) => (
                          <View style={row}>
                            <Control
                              quiet
                              label={nameOf(item())}
                              selected={props.selected === item()}
                              testID={'layer-' + item()}
                              onPress={() => props.onSelect(item())}
                            />
                            <Control
                              quiet
                              label={props.hidden.includes(item()) ? 'Show' : 'Hide'}
                              testID={'visibility-' + item()}
                              onPress={() => props.onToggle(item())}
                            />
                          </View>
                        )}
                      </Each>
                    )}
                  </View>
                )}
              </View>
            )
          })}
        </View>
      ))}
    </Scroll>
  )
}

function Inspector(props: {
  selected: NodeId
  design: StudioDocument
  edit: (design: StudioDocument) => void
  onFocus: () => void
}) {
  const custom = () =>
    isComponent(props.selected) ? props.design.appearance[props.selected] : undefined
  const style = () => ({ ...initialAppearance, ...custom() })
  const change = (next: Partial<Appearance>) =>
    props.edit({
      ...props.design,
      appearance: { ...props.design.appearance, [props.selected]: { ...custom(), ...next } },
    })
  return (
    <Scroll
      style={{ flex: 1, backgroundColor: Brand().surface }}
      contentStyle={{ padding: 16, gap: 16 }}
    >
      <Caption>Global tokens</Caption>
      <ColorControl
        label="Brand color"
        color={props.design.seed}
        onApply={(seed) => props.edit({ ...props.design, seed })}
      />
      <ColorControl
        label="Accent"
        color={props.design.accent}
        onApply={(accent) => props.edit({ ...props.design, accent })}
      />
      <Select
        accessibilityLabel="Font"
        items={fontChoices.map((value) => ({ value, title: value }))}
        value={props.design.font}
        style={inputStyle()}
        trigger={
          <Text style={{ fontFamily: fonts.sans, color: Brand().text }}>{props.design.font}</Text>
        }
        popupStyle={{
          padding: 6,
          borderRadius: radius.panel,
          backgroundColor: Brand().surface,
          boxShadow: shadow,
        }}
        itemStyle={{ paddingVertical: 10, paddingHorizontal: 12, color: Brand().text }}
        onChange={(e) => {
          if (isFont(e.value)) props.edit({ ...props.design, font: e.value })
        }}
      />
      <Stepper
        label="Font size"
        value={props.design.fontSize}
        min={12}
        max={20}
        onChange={(fontSize) => props.edit({ ...props.design, fontSize })}
      />
      <Text style={{ ...type.label, fontFamily: fonts.sans, fontWeight: 600, color: Brand().text }}>
        {nameOf(props.selected)}
      </Text>
      <Control label="Isolate preview" onPress={props.onFocus} />
      {isComponent(props.selected) && (
        <View style={{ gap: 12 }}>
          <Caption>{'catalog/' + props.selected + '.tsx'}</Caption>
          <ColorControl
            label="Background"
            color={style().background}
            onApply={(background) => change({ background })}
          />
          <ColorControl
            label="Text color"
            color={style().color}
            onApply={(color) => change({ color })}
          />
          <Stepper
            label="Radius"
            value={style().radius}
            min={0}
            max={64}
            onChange={(value) => change({ radius: value })}
          />
          <Stepper
            label="Padding"
            value={style().padding}
            min={0}
            max={64}
            onChange={(padding) => change({ padding })}
          />
          <Control
            label="Reset appearance"
            disabled={!custom()}
            onPress={() => {
              const appearance = { ...props.design.appearance }
              if (isComponent(props.selected)) delete appearance[props.selected]
              props.edit({ ...props.design, appearance })
            }}
          />
        </View>
      )}
      <Control label="Reset design" onPress={() => props.edit(initialDocument)} />
    </Scroll>
  )
}

const wide = () => windowSize().width >= 950

function inputStyle() {
  return {
    minHeight: 36,
    paddingVertical: 6,
    paddingHorizontal: 12,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: Brand().text,
    backgroundColor: Brand().fill1,
    borderRadius: radius.tile,
  }
}

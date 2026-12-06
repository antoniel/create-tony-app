import { Scroll, Text, View } from 'nsh'
import { catalog } from './catalog'
import { Action, Label, row } from './catalog/controls'
import { type StudioDocument, initialAppearance, PreviewAppearance, PreviewTheme } from './design'
import { componentIds, isComponent, nameOf, type ComponentId, type NodeId } from './registry'
import { navigate } from './navigation'

export const ink = '#f2e9dc'
export const muted = '#afa59b'
export const border = '#443c34'
export const panel = '#211d19'
export const surface = '#2b2520'

export function CatalogPage(props: { page: ComponentId | 'components'; design: StudioDocument }) {
  return (
    <Scroll style={{ flex: 1, backgroundColor: panel }} contentStyle={{ padding: 16, gap: 12 }}>
      <View style={row}>
        <View style={{ backgroundColor: '#fffaf1' }}>
          <Action label="Back to Studio" onPress={() => navigate('studio')} />
        </View>
        {props.page !== 'components' && (
          <View style={{ backgroundColor: '#fffaf1' }}>
            <Action label="All components" onPress={() => navigate('components')} />
          </View>
        )}
      </View>
      <Text role="header" style={{ color: ink, fontSize: 22, fontWeight: 'bold' }}>
        {props.page === 'components' ? 'Components' : nameOf(props.page)}
      </Text>
      <Each of={props.page === 'components' ? componentIds : [props.page]}>
        {(id) => (
          <View style={{ gap: 8, maxWidth: 520 }}>
            {props.page === 'components' ? (
              <Text role="link" onPress={() => navigate(id())} style={{ color: ink }}>
                {nameOf(id())}
              </Text>
            ) : (
              <Text style={{ color: muted, fontFamily: 'monospace' }}>
                {'catalog/' + id() + '.tsx'}
              </Text>
            )}
            <Preview id={id()} design={props.design} />
            {props.page !== 'components' && (
              <View role="navigation" accessibilityLabel="Adjacent components" style={row}>
                {[-1, 1].map((step) => {
                  const next = componentIds[componentIds.indexOf(id()) + step]
                  return (
                    next && (
                      <Text
                        role="link"
                        onPress={() => navigate(next)}
                        style={{ color: ink, padding: 6 }}
                      >
                        {step < 0 ? '← ' + nameOf(next) : nameOf(next) + ' →'}
                      </Text>
                    )
                  )
                })}
              </View>
            )}
          </View>
        )}
      </Each>
    </Scroll>
  )
}

export function Preview(props: { id: NodeId; design: StudioDocument }) {
  const style = () => (isComponent(props.id) ? props.design.appearance[props.id] : undefined)
  return (
    <View
      style={{
        padding: style()?.padding ?? 12,
        borderRadius: style()?.radius ?? 8,
        backgroundColor: style()?.background ?? initialAppearance.background,
        borderWidth: 1,
        borderColor: props.design.seed,
        gap: 8,
      }}
    >
      <PreviewAppearance.Provider value={style() ?? {}}>
        <PreviewTheme.Provider
          value={{
            color: style()?.color ?? initialAppearance.color,
            fontSize: props.design.fontSize,
            fontFamily: props.design.font,
          }}
        >
          {() => {
            const id = props.id
            if (isComponent(id)) {
              const Example = catalog[id]
              return <Example />
            }
            if (id === 'tokens')
              return (
                <View style={{ gap: 6 }}>
                  {[props.design.seed, props.design.accent].map((color) => (
                    <View style={row}>
                      <View style={{ width: 20, height: 20, backgroundColor: color }} />
                      <Label>{color}</Label>
                    </View>
                  ))}
                  <Label>{props.design.font}</Label>
                </View>
              )
            if (id === 'component-detail')
              return (
                <View style={{ gap: 8 }}>
                  <Label>Component detail</Label>
                  <Preview id="code" design={props.design} />
                  <Action label="Open Code" onPress={() => navigate('code')} />
                </View>
              )
            return (
              <View style={{ gap: 8 }}>
                <Label>Components</Label>
                {(['badge', 'button', 'input', 'switch'] as const).map((component) => (
                  <Preview id={component} design={props.design} />
                ))}
                <Action label="Open gallery" onPress={() => navigate('components')} />
              </View>
            )
          }}
        </PreviewTheme.Provider>
      </PreviewAppearance.Provider>
    </View>
  )
}

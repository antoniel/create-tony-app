import { Scroll, Text, View } from 'nsh'
import { catalog } from './catalog'
import { Action, Label, row } from './catalog/controls'
import { type StudioDocument, initialAppearance, PreviewAppearance, PreviewTheme } from './design'
import { componentIds, isComponent, nameOf, type ComponentId, type NodeId } from './registry'
import { navigate } from './navigation'
import { Brand, fonts, radius, tracking, type } from './tokens'

export function CatalogPage(props: { page: ComponentId | 'components'; design: StudioDocument }) {
  return (
    <Scroll
      style={{ flex: 1, backgroundColor: Brand().surface }}
      contentStyle={{ padding: 24, gap: 24 }}
    >
      <View style={row}>
        <Action label="Back to Studio" onPress={() => navigate('studio')} />
        {props.page !== 'components' && (
          <Action label="All components" onPress={() => navigate('components')} />
        )}
      </View>
      <Text role="header" style={{ ...type.title, fontFamily: fonts.sans, color: Brand().text }}>
        {props.page === 'components' ? 'Components' : nameOf(props.page)}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
        <Each of={props.page === 'components' ? componentIds : [props.page]}>
          {(id) => (
            <View
              style={{ gap: 12, width: props.page === 'components' ? 340 : 520, maxWidth: '100%' }}
            >
              {props.page === 'components' ? (
                <Text
                  role="link"
                  onPress={() => navigate(id())}
                  style={{ ...type.label, fontFamily: fonts.sans, color: Brand().text }}
                >
                  {nameOf(id())}
                </Text>
              ) : (
                <Text
                  style={{ ...type.caption, color: Brand().textQuiet, fontFamily: 'monospace' }}
                >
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
                          style={{
                            ...type.body,
                            fontFamily: fonts.sans,
                            color: Brand().textMuted,
                            paddingVertical: 12,
                          }}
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
      </View>
    </Scroll>
  )
}

export function Preview(props: { id: NodeId; design: StudioDocument }) {
  const style = () => (isComponent(props.id) ? props.design.appearance[props.id] : undefined)
  return (
    <View
      style={{
        padding: style()?.padding ?? 12,
        borderRadius: style()?.radius ?? radius.tile,
        backgroundColor: style()?.background ?? Brand().fill1,
        gap: 8,
      }}
    >
      <PreviewAppearance.Provider value={style() ?? {}}>
        <PreviewTheme.Provider
          value={{
            color: style()?.color ?? initialAppearance.color,
            fontSize: props.design.fontSize,
            fontFamily: props.design.font,
            letterSpacing: tracking(props.design.fontSize),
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
                  <View style={row}>
                    {swatches().map((color) => (
                      <View
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: radius.full,
                          borderWidth: 1,
                          borderColor: Brand().divider,
                          backgroundColor: color,
                        }}
                      />
                    ))}
                  </View>
                  <Label tone="muted">
                    {props.design.seed + ' · ' + props.design.accent + ' · ' + props.design.font}
                  </Label>
                </View>
              )
            if (id === 'component-detail')
              return (
                <View style={{ gap: 8 }}>
                  <Label>Component detail</Label>
                  <Preview id="code" design={props.design} />
                  <Action variant="primary" label="Open Code" onPress={() => navigate('code')} />
                </View>
              )
            return (
              <View style={{ gap: 8 }}>
                <Label>Components</Label>
                {(['badge', 'button', 'input', 'switch'] as const).map((component) => (
                  <Preview id={component} design={props.design} />
                ))}
                <Action
                  variant="primary"
                  label="Open gallery"
                  onPress={() => navigate('components')}
                />
              </View>
            )
          }}
        </PreviewTheme.Provider>
      </PreviewAppearance.Provider>
    </View>
  )
}

function swatches() {
  return [
    Brand().primary,
    Brand().accent,
    Brand().accentSoftStrong,
    Brand().accentSoft,
    Brand().fill1,
  ]
}

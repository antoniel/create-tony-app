import {
  Canvas,
  computed,
  cleanup,
  effect,
  keymap,
  PanResponder,
  reduceMotion,
  signal,
  Text,
  View,
  Scroll,
} from 'nsh'
import type { CanvasRenderingContext2D } from 'nsh'
import type { Point, ScrollRef } from 'nsh/types'
import { cardWidth, type StudioDocument } from './design'
import { arrange, sizeOf, type NodeSize } from './layout'
import { levels, nameOf, nodeIds, nodes, type NodeId } from './registry'
import { Preview } from './preview'
import { Brand, fonts, radius, type } from './tokens'
import { Caption, Control } from './editor-controls'
import { row } from './catalog/controls'

export function Board(props: {
  design: StudioDocument
  selected: NodeId
  onSelect: (id: NodeId) => void
  onMove: (id: NodeId, position: Point) => void
  onArrange: () => void
  onReady: (reveal?: (id: NodeId) => void) => void
}) {
  const sizes = signal<Record<string, NodeSize>>({})
  const visible = computed(() => nodeIds.filter((id) => !props.design.hidden.includes(id)))
  const layout = computed(() =>
    arrange(
      visible().map((id) => ({ id, level: nodes[id].level, cluster: nodes[id].cluster })),
      sizes(),
    ),
  )
  const offset = signal({ x: 0, y: 0, scale: 1 })
  const drag = signal<{ id: NodeId; point: Point } | null>(null)
  const base = (id: NodeId) => props.design.positions[id] ?? layout().positions[id]
  const point = (id: NodeId) => {
    const moving = drag()
    return moving?.id === id ? moving.point : base(id)
  }
  const bounds = computed(() => {
    const ids = visible()
    const left = Math.min(-28, ...ids.map((id) => base(id).x - 28))
    const top = Math.min(-28, ...ids.map((id) => base(id).y - 28))
    return {
      left,
      top,
      width: Math.max(320, ...ids.map((id) => base(id).x + cardWidth + 28)) - left,
      height: Math.max(280, ...ids.map((id) => base(id).y + sizeOf(id, sizes()).height + 28)) - top,
    }
  })
  let scroll: ScrollRef | undefined
  let viewport = { width: 0, height: 0 }
  props.onReady((id) => {
    if (!visible().includes(id)) return
    const p = point(id)
    scroll?.zoomTo({
      scale: 1,
      x: p.x - bounds().left + cardWidth / 2,
      y: p.y - bounds().top + sizeOf(id, sizes()).height / 2,
      animated: !reduceMotion(),
    })
  })
  const focused = signal<NodeId | null>(null)
  effect(() => {
    const id = focused()
    if (!id) return
    const nudge = (x: number, y: number) => {
      const position = base(id)
      props.onMove(id, { x: position.x + x, y: position.y + y })
    }
    return keymap.bind(
      {
        left: () => nudge(-1, 0),
        right: () => nudge(1, 0),
        up: () => nudge(0, -1),
        down: () => nudge(0, 1),
        'shift+left': () => nudge(-10, 0),
        'shift+right': () => nudge(10, 0),
        'shift+up': () => nudge(0, -10),
        'shift+down': () => nudge(0, 10),
      },
      { repeat: true },
    )
  })
  cleanup(() => props.onReady())
  let panOrigin = { x: 0, y: 0 }
  const panBoard = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      g.numberActiveTouches === 1 && Math.abs(g.dx) + Math.abs(g.dy) > 5,
    onPanResponderGrant: () => {
      panOrigin = offset()
    },
    onPanResponderMove: (_, g) =>
      scroll?.scrollTo({ x: panOrigin.x - g.dx, y: panOrigin.y - g.dy, animated: false }),
  })
  const fit = () => {
    const { width, height } = bounds()
    scroll?.zoomTo({
      scale: Math.min(1, viewport.width / width, viewport.height / height),
      x: width / 2,
      y: height / 2,
      animated: !reduceMotion(),
    })
  }
  const draw = (cx: CanvasRenderingContext2D, width: number, height: number) => {
    const camera = offset()
    const step = Math.max(10, 24 * camera.scale)
    cx.fillStyle = Brand().border
    for (let x = -camera.x % step; x < width; x += step)
      for (let y = -camera.y % step; y < height; y += step) cx.fillRect(x, y, 1.5, 1.5)
    cx.translate(-camera.x, -camera.y)
    cx.scale(camera.scale, camera.scale)
    cx.translate(-bounds().left, -bounds().top)
    const shown = new Set(visible())
    for (const id of shown) {
      for (const dependency of nodes[id].uses) {
        if (!shown.has(dependency)) continue
        const src = point(dependency),
          dst = point(id)
        const x = src.x + cardWidth,
          y = src.y + sizeOf(dependency, sizes()).height / 2
        const endY = dst.y + sizeOf(id, sizes()).height / 2
        cx.strokeStyle =
          props.selected === id || props.selected === dependency ? Brand().accent : Brand().border
        cx.lineWidth = 2
        cx.beginPath()
        cx.moveTo(x, y)
        cx.bezierCurveTo((x + dst.x) / 2, y, (x + dst.x) / 2, endY, dst.x, endY)
        cx.stroke()
      }
    }
  }
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <View style={{ ...row, paddingVertical: 8, paddingHorizontal: 16 }}>
        <Control label="Fit all" onPress={fit} />
        <Control label="100%" onPress={() => scroll?.zoomTo({ scale: 1 })} />
        <Control label="Auto layout" onPress={props.onArrange} />
        <Caption>Drag a title to move a card</Caption>
      </View>
      <View
        style={{ flex: 1 }}
        onLayout={(e) => {
          viewport = e.bounds.size
        }}
      >
        <Canvas
          style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none' }}
          draw={(cx, size) => draw(cx, size.width, size.height)}
        />
        <Scroll
          testID="canvas"
          horizontal
          ref={(ref) => {
            scroll = ref
          }}
          minimumZoomScale={0.025}
          maximumZoomScale={3}
          onScroll={(e) => offset.set({ ...e.offset, scale: e.zoomScale })}
          style={{ flex: 1 }}
        >
          <View style={{ width: bounds().width, height: bounds().height }}>
            <View
              style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
              {...panBoard.panHandlers}
            />
            {levels.map((level) => (
              <Text
                style={{
                  position: 'absolute',
                  top: 12 - bounds().top,
                  left: (layout().columns[level] ?? 0) - bounds().left,
                  ...type.heading,
                  fontFamily: fonts.sans,
                  color: Brand().text,
                }}
              >
                {level}
              </Text>
            ))}
            <Each of={layout().bands} key={(band) => band.id}>
              {(band) => (
                <Text
                  style={{
                    position: 'absolute',
                    left: band().x + 14 - bounds().left,
                    top: band().y - bounds().top,
                    ...type.caption,
                    fontFamily: fonts.sans,
                    color: Brand().textQuiet,
                  }}
                >
                  {band().label}
                </Text>
              )}
            </Each>
            <Each of={visible()}>
              {(item) => {
                const id = item()
                let start: Point
                const pan = PanResponder.create({
                  onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 5,
                  onPanResponderGrant: () => {
                    start = base(id)
                  },
                  onPanResponderMove: (_, g) =>
                    drag.set({
                      id,
                      point: {
                        x: start.x + g.dx / offset().scale,
                        y: start.y + g.dy / offset().scale,
                      },
                    }),
                  onPanResponderRelease: (_, g) => {
                    props.onMove(id, {
                      x: Math.round(start.x + g.dx / offset().scale),
                      y: Math.round(start.y + g.dy / offset().scale),
                    })
                    drag.set(null)
                  },
                  onPanResponderTerminate: () => drag.set(null),
                })
                return (
                  <View
                    testID={'card-' + id}
                    onLayout={({ bounds: frame }) => {
                      const height = Math.ceil(frame.size.height)
                      if (height && sizes()[id]?.height !== height)
                        sizes.update((all) => ({ ...all, [id]: { width: cardWidth, height } }))
                    }}
                    style={{
                      position: 'absolute',
                      width: cardWidth,
                      left: point(id).x - bounds().left,
                      top: point(id).y - bounds().top,
                      padding: 16,
                      gap: 8,
                      backgroundColor: Brand().surface,
                      borderWidth: 1,
                      transitionProperty: 'colors',
                      transitionDuration: reduceMotion() ? 0 : 180,
                      borderColor: props.selected === id ? Brand().primary : Brand().divider,
                      borderRadius: radius.card,
                    }}
                  >
                    <View
                      testID={'select-' + id}
                      role="button"
                      onFocus={() => focused.set(id)}
                      onBlur={() => focused.set(null)}
                      accessibilityLabel={nameOf(id)}
                      onPress={() => props.onSelect(id)}
                      {...pan.panHandlers}
                    >
                      <Text
                        style={{
                          ...type.body,
                          fontFamily: fonts.sans,
                          fontWeight: 600,
                          color: Brand().text,
                          paddingVertical: 6,
                          paddingHorizontal: 4,
                        }}
                      >
                        {nameOf(id)}
                      </Text>
                    </View>
                    <Preview id={id} design={props.design} />
                  </View>
                )
              }}
            </Each>
          </View>
        </Scroll>
      </View>
    </View>
  )
}

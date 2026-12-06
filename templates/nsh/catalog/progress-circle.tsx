import { Canvas } from 'nsh'

export function ProgressCirclePreview() {
  return (
    <Canvas
      accessibilityLabel="65% complete"
      style={{ width: 56, height: 56 }}
      draw={(cx) => {
        cx.lineWidth = 6
        cx.strokeStyle = '#dbd2c5'
        cx.beginPath()
        cx.arc(28, 28, 21, 0, 2 * Math.PI)
        cx.stroke()
        cx.strokeStyle = '#487451'
        cx.beginPath()
        cx.arc(28, 28, 21, -Math.PI / 2, Math.PI * 0.8)
        cx.stroke()
      }}
    />
  )
}

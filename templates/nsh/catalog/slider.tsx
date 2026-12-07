import { signal, View } from 'nsh'
import { Slider } from 'nsh/base'
import { Brand, radius } from '../tokens'
import { Label } from './controls'

export function SliderPreview() {
  const value = signal(45)
  return (
    <View style={{ gap: 6 }}>
      <Label tone="muted">{value()}</Label>
      <Slider
        accessibilityLabel="Volume"
        value={value()}
        onChange={(e) => value.set(Number(e.value))}
        trackStyle={{ height: 6, borderRadius: radius.full, backgroundColor: Brand().fill2 }}
        rangeStyle={{ height: 6, borderRadius: radius.full, backgroundColor: Brand().primary }}
        thumbStyle={{
          width: 20,
          height: 20,
          borderRadius: radius.full,
          borderWidth: 2,
          borderColor: Brand().primary,
          backgroundColor: Brand().surface,
        }}
      />
    </View>
  )
}

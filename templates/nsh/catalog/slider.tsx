import { signal, View } from 'nsh'
import { Slider } from 'nsh/base'
import { Label } from './controls'

export function SliderPreview() {
  const value = signal(45)
  return (
    <View style={{ gap: 6 }}>
      <Label>{value()}</Label>
      <Slider
        accessibilityLabel="Volume"
        value={value()}
        onChange={(e) => value.set(Number(e.value))}
        trackStyle={{ height: 6, backgroundColor: '#cec4b7' }}
        indicatorStyle={{ backgroundColor: '#7b5940' }}
        thumbStyle={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#4e4035' }}
      />
    </View>
  )
}

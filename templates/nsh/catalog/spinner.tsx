import { reduceMotion, View } from 'nsh'

export function SpinnerPreview() {
  return (
    <View
      role="progressbar"
      accessibilityLabel="Loading"
      class={reduceMotion() ? '' : 'animate-spin'}
      style={{
        width: 24,
        height: 24,
        borderWidth: 3,
        borderColor: '#d9d2c7',
        borderTopColor: '#75543b',
        borderRadius: 12,
      }}
    />
  )
}

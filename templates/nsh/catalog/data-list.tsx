import { View } from 'nsh'
import { Label, row } from './controls'

export function DataListPreview() {
  return (
    <View style={{ gap: 6 }}>
      {[
        ['Runtime', 'Native Shell'],
        ['Platform', 'Universal'],
      ].map(([key, value]) => (
        <View style={row}>
          <Label tone="muted">{key}</Label>
          <Label>{value}</Label>
        </View>
      ))}
    </View>
  )
}

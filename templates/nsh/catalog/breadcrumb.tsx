import { View } from 'nsh'
import { Action, Label, row } from './controls'
import { navigate } from '../navigation'

export function BreadcrumbPreview() {
  return (
    <View role="navigation" style={row}>
      <Action label="Components" onPress={() => navigate('components')} />
      <Label>/ Breadcrumb</Label>
    </View>
  )
}

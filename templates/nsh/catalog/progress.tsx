import { Progress } from 'nsh/base'
import { Label } from './controls'

export function ProgressPreview() {
  return (
    <Progress
      accessibilityLabel="Completion"
      value={65}
      trackStyle={{ height: 8, backgroundColor: '#dcd7cc' }}
      indicatorStyle={{ backgroundColor: '#487451' }}
    >
      <Label>65%</Label>
    </Progress>
  )
}

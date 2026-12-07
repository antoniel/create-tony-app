import { Progress } from 'nsh/base'
import { Brand, radius } from '../tokens'
import { Label } from './controls'

export function ProgressPreview() {
  return (
    <Progress
      accessibilityLabel="Completion"
      value={65}
      trackStyle={{ height: 8, borderRadius: radius.full, backgroundColor: Brand().fill2 }}
      indicatorStyle={{ height: 8, borderRadius: radius.full, backgroundColor: Brand().primary }}
    >
      <Label tone="muted">65%</Label>
    </Progress>
  )
}

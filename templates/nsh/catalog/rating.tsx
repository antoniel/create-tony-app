import { Rating, RatingStar } from '../behaviors/components/rating'
import { Label, row } from './controls'

export function RatingPreview() {
  return (
    <Rating defaultValue={3} style={row}>
      {[1, 2, 3, 4, 5].map((n) => (
        <RatingStar
          value={String(n)}
          accessibilityLabel={`Rate ${n}`}
          render={(star) => <Label>{star.filled ? '★' : '☆'}</Label>}
        />
      ))}
    </Rating>
  )
}

import { Text } from 'nsh'
import { Rating, RatingStar } from '../behaviors/components/rating'
import { Brand, ring } from '../tokens'
import { row } from './controls'

export function RatingPreview() {
  return (
    <Rating defaultValue={3} style={{ ...row, gap: 0 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <RatingStar
          value={String(n)}
          accessibilityLabel={`Rate ${n}`}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
          focusVisibleStyle={ring()}
          render={(star) => (
            <Text style={{ fontSize: 24, color: star.filled ? Brand().accent : Brand().border }}>
              ★
            </Text>
          )}
        />
      ))}
    </Rating>
  )
}

import { signal } from 'nsh'
import { Pagination } from 'nsh/base'
import { field } from './controls'

export function PaginationPreview() {
  const page = signal(1)
  return (
    <Pagination
      page={page()}
      totalPages={3}
      accessibilityLabel="Preview pages"
      itemStyle={field()}
      onChange={(e) => page.set(e.page)}
    />
  )
}

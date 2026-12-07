import { signal } from 'nsh'
import { Pagination } from 'nsh/base'
import { PreviewTheme } from '../design'
import { Brand, radius } from '../tokens'

export function PaginationPreview() {
  const page = signal(1)
  return (
    <Pagination
      page={page()}
      totalPages={3}
      accessibilityLabel="Preview pages"
      itemStyle={{
        ...PreviewTheme(),
        minWidth: 44,
        minHeight: 44,
        padding: 10,
        textAlign: 'center',
        borderWidth: 1,
        borderColor: Brand().border,
        borderRadius: radius.full,
        backgroundColor: Brand().surface,
      }}
      onChange={(e) => page.set(e.page)}
    />
  )
}

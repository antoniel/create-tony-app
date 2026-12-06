import { signal, UrlScheme } from 'nsh'
import { isComponent, type ComponentId } from './registry'

export type Route = 'studio' | 'components' | ComponentId
export function routeFrom(url: string | null): Route {
  const path = (url ?? '').split('#')[1]?.replace(/^\//, '') ?? ''
  if (path === 'components') return 'components'
  const id = path.replace(/^components\//, '')
  return path.startsWith('components/') && isComponent(id) ? id : 'studio'
}
export const route = signal<Route>(routeFrom(UrlScheme.url()))
export function navigate(next: Route) {
  if (next === route()) return
  route.set(next)
  const path =
    next === 'studio' ? '/' : next === 'components' ? '/components' : '/components/' + next
  UrlScheme.setUrl('#' + path, { history: 'push' })
}

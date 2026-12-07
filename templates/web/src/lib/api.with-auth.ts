import { treaty } from '@elysia/eden'
import type { App } from '@app/api'

// The session cookie belongs to the API origin, so each request must include it.
export const api = treaty<App>(import.meta.env.VITE_API_URL ?? 'http://localhost:3001', {
  fetch: { credentials: 'include' },
})

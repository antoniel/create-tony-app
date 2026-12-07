import { signal, Storage } from 'nsh'

// The API that serves Better Auth. Set the deployed URL before `bun run build`.
export const apiUrl = 'http://localhost:3001'

export interface AuthUser {
  id: string
  name: string
  email: string
}

// The signed-in user. Components that read it update when it changes.
export const user = signal<AuthUser | null>(null)

export async function signUp(name: string, email: string, password: string) {
  return await startSession('/api/auth/sign-up/email', JSON.stringify({ name, email, password }))
}

export async function signIn(email: string, password: string) {
  return await startSession('/api/auth/sign-in/email', JSON.stringify({ email, password }))
}

export async function signOut() {
  await authFetch('/api/auth/sign-out', { method: 'POST' })
  await Storage.removeItem(tokenKey)
  user.set(null)
}

// Call once at startup to sign in again with the saved token.
export async function restoreSession() {
  if ((await Storage.getItem(tokenKey)) === null) return null

  const response = await authFetch('/me')
  if (response.status === 401) await Storage.removeItem(tokenKey)
  const restored: AuthUser | null = response.ok ? await response.json() : null
  user.set(restored)
  return restored
}

// `fetch` for the API. It sends the saved token, because NSH keeps no cookies.
export async function authFetch(path: string, init?: RequestInit) {
  const token = await Storage.getItem(tokenKey)
  const headers = new Headers(init?.headers)
  if (token !== null) headers.set('Authorization', `Bearer ${token}`)
  return await fetch(apiUrl + path, { ...init, headers })
}

async function startSession(path: string, body: string) {
  const response = await fetch(apiUrl + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })
  const result: { user?: AuthUser; message?: string } = await response.json()
  const token = response.headers.get('set-auth-token')
  if (!response.ok || !result.user || token === null) {
    throw new Error(result.message ?? 'Could not start the session')
  }

  await Storage.setItem(tokenKey, token)
  user.set(result.user)
  return result.user
}

const tokenKey = 'auth.token'

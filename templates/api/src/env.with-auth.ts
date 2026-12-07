import { Elysia, t, type Static } from 'elysia'

export const envSchema = t.Object({
  PORT: t.Numeric(),
  DATABASE_URL: t.String({ minLength: 1 }),
  BETTER_AUTH_SECRET: t.String({ minLength: 32 }),
  BETTER_AUTH_URL: t.String({ format: 'uri' }),
  TRUSTED_ORIGINS: t.String(),
})

export type Env = Static<typeof envSchema>

new Elysia({ name: 'env' }).env(envSchema)

export const env: Env = {
  PORT: Number(process.env.PORT),
  DATABASE_URL: String(process.env.DATABASE_URL),
  BETTER_AUTH_SECRET: String(process.env.BETTER_AUTH_SECRET),
  BETTER_AUTH_URL: String(process.env.BETTER_AUTH_URL),
  TRUSTED_ORIGINS: process.env.TRUSTED_ORIGINS ?? '',
}

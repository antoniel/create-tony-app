import type { Auth } from "@app/auth";
import { Elysia } from "elysia";

export function createAuthRoute(auth: Auth) {
  return new Elysia({ name: "auth" })
    .mount(auth.handler)
    .get("/me", async ({ request, status }) => {
      const session = await auth.api.getSession({ headers: request.headers });

      return session ? session.user : status(401, "Unauthorized");
    });
}

// Use as `beforeHandle` to reject requests that have no session.
export function createRequireSession(auth: Auth) {
  return async ({ request }: { request: Request }) => {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session) {
      return new Response("Unauthorized", { status: 401 });
    }
  };
}

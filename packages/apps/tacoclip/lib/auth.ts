import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { count } from "drizzle-orm"
import { pool, db } from "@/lib/db"
import { user } from "@/lib/db/schema"

// Cadastro fechado após 2 contas (briefing TACOCLIP). Produção: STRICT.
const MAX_USERS = Number(process.env.AUTH_MAX_USERS || "2")
const SIGNUP_DISABLED = process.env.AUTH_SIGNUP_DISABLED !== "false"
// Sessão mais curta em produção = menos janela se cookie vazar
const SESSION_DAYS = Number(process.env.AUTH_SESSION_DAYS || "3")

export const auth = betterAuth({
  database: pool,
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    // Melhor Auth: disableSignUp se existir no schema da versão instalada
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => {
          if (SIGNUP_DISABLED) {
            const [{ value }] = await db.select({ value: count() }).from(user)
            if (value >= MAX_USERS) {
              throw new APIError("FORBIDDEN", {
                message:
                  "Cadastro fechado: TACOCLIP é privado (máx. 2 contas). Contate o owner.",
              })
            }
          }
          // Allowlist opcional no signup
          const allowed = (process.env.AUTH_ALLOWED_EMAILS || "")
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean)
          if (allowed.length > 0) {
            const email = (newUser.email || "").toLowerCase()
            if (!allowed.includes(email)) {
              throw new APIError("FORBIDDEN", {
                message: "E-mail não autorizado para cadastro neste app.",
              })
            }
          }
          return { data: newUser }
        },
      },
    },
  },
  trustedOrigins: [
    ...(process.env.NODE_ENV === "development"
      ? [
          "http://localhost:3000",
          "http://localhost:3001",
          "http://127.0.0.1:3000",
          "http://127.0.0.1:3010",
          "http://localhost:3010",
          "https://*.vusercontent.net",
        ]
      : []),
    // Produção: só o domínio canônico
    "https://tacoclip1.vercel.app",
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
    ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * Math.max(1, Math.min(SESSION_DAYS, 7)),
    updateAge: 60 * 60 * 12,
  },
  advanced: {
    defaultCookieAttributes: {
      // Produção: SameSite=Lax + Secure (não None — reduz CSRF cross-site)
      sameSite:
        process.env.NODE_ENV === "development"
          ? ("none" as const)
          : ("lax" as const),
      secure: true,
      httpOnly: true,
    },
  },
})

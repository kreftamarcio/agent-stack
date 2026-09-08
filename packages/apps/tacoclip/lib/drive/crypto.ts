/**
 * Criptografia leve de refresh tokens (AES-256-GCM).
 * Chave derivada de BETTER_AUTH_SECRET (ou DRIVE_TOKEN_SECRET).
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"

function keyBytes(): Buffer {
  // Acesso dinâmico (sem inlining vazio no build)
  const secret =
    process.env["DRIVE_TOKEN_SECRET"] ||
    process.env["BETTER_AUTH_SECRET"] ||
    "tacoclip-dev-insecure"
  return createHash("sha256").update(secret).digest()
}

/** Formato: v1.<iv_b64>.<tag_b64>.<cipher_b64> */
export function encryptToken(plain: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", keyBytes(), iv)
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    enc.toString("base64url"),
  ].join(".")
}

export function decryptToken(payload: string): string {
  const parts = payload.split(".")
  if (parts.length !== 4 || parts[0] !== "v1") {
    // legado: token em texto plano (migração)
    return payload
  }
  const [, ivB64, tagB64, dataB64] = parts
  const iv = Buffer.from(ivB64, "base64url")
  const tag = Buffer.from(tagB64, "base64url")
  const data = Buffer.from(dataB64, "base64url")
  const decipher = createDecipheriv("aes-256-gcm", keyBytes(), iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8")
}

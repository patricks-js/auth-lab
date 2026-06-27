import { env } from "./env";

export async function randomBase64String(len = 24) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("base64");
}

export function getJwtConfig() {
  return {
    algorithm: "HS256",
    expiration: "15 minutes",
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    secret: new TextEncoder().encode(env.JWT_SECRET),
  };
}

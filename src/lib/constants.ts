import { env } from "./env";

export const jwtConfig = {
  algorithm: "HS256",
  expiration: "15 minutes",
  issuer: env.JWT_ISSUER,
  audience: env.JWT_AUDIENCE,
  secret: new TextEncoder().encode(env.JWT_SECRET),
} as const;

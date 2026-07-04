import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url().startsWith("postgresql://"),
  REDIS_URL: z.url().startsWith("redis://"),
  JWT_SECRET: z.base64().min(32),
  JWT_ISSUER: z.url(),
  JWT_AUDIENCE: z.url(),
});

export const env = envSchema.parse(Bun.env);

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { z } from "zod";
import * as jose from "jose";
import { jwtConfig } from "@/lib/constants";
import { randomBase64String } from "@/lib/utils";
import { randomUUIDv7, redis } from "bun";

const REFRESH_TOKEN_EXPIRY = 60 * 60 * 24 * 7; // 7 dias

export const authRoutes = new Elysia({ prefix: "/auth" })
  .post(
    "/register",
    async ({ body, status }) => {
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, body.email));

      if (existingUser) {
        return status("Conflict", {
          message: "Email unavailable.",
        });
      }

      const passwordHash = await Bun.password.hash(body.password);

      await db.insert(users).values({
        name: body.name,
        email: body.email,
        password: passwordHash,
      });
    },
    {
      body: z.object({
        name: z.string(),
        email: z.email(),
        password: z.string().min(8),
      }),
    },
  )
  .post(
    "/login",
    async ({ body, status, cookie: { auth } }) => {
      const [user] = await db
        .select({ id: users.id, password: users.password })
        .from(users)
        .where(eq(users.email, body.email));

      if (!user) {
        return status("Unauthorized", {
          message: "Login or password incorrect!",
        });
      }

      const passwordMatch = await Bun.password.verify(
        body.password,
        user.password,
      );
      if (!passwordMatch) {
        return status("Unauthorized", {
          message: "Login or password incorrect!",
        });
      }

      const { algorithm, audience, issuer, expiration, secret } = jwtConfig;

      const familyId = randomUUIDv7();
      const refreshToken = randomBase64String();
      const redisKey = `refresh_token:${refreshToken}`;
      const refreshTokenData = {
        userId: user.id,
        familyId,
        revoked: "false",
      };

      const [accessToken] = await Promise.all([
        new jose.SignJWT()
          .setProtectedHeader({ alg: algorithm, typ: "JWT" })
          .setSubject(user.id)
          .setIssuedAt()
          .setAudience(audience)
          .setIssuer(issuer)
          .setExpirationTime(expiration)
          .sign(secret),
        redis.hset(redisKey, refreshTokenData),
        redis.expire(redisKey, REFRESH_TOKEN_EXPIRY),
      ]);

      auth?.set({
        value: refreshToken,
        httpOnly: true,
        path: "/",
        secure: true,
        sameSite: "lax",
      });

      return {
        accessToken,
      };
    },
    {
      body: z.object({
        email: z.email(),
        password: z.string().min(8),
      }),
    },
  )
  .post(
    "/refresh",
    async ({ cookie: { auth }, status }) => {
      const redisKey = `refresh_token:${auth.value}`;

      let tokenData = await redis.hgetall(redisKey);

      if (!tokenData || !tokenData["userId"]) {
        return status("Unauthorized", {
          message: "Refresh token expired or invalid.",
        });
      }

      if (tokenData["revoked"] === "true") {
        return status("Unauthorized", {
          message: "Token revoked.",
        });
      }

      const expired = await redis.ttl(redisKey);

      const { algorithm, audience, issuer, expiration, secret } = jwtConfig;

      const accessToken = await new jose.SignJWT()
        .setProtectedHeader({ alg: algorithm, typ: "JWT" })
        .setSubject("userId")
        .setIssuedAt()
        .setAudience(audience)
        .setIssuer(issuer)
        .setExpirationTime(expiration)
        .sign(secret);

      return {
        accessToken,
      };
    },
    {
      cookie: t.Cookie({
        auth: t.String(),
      }),
    },
  );

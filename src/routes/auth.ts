import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { z } from "zod";
import * as jose from "jose";
import { getJwtConfig, randomBase64String } from "@/lib/utils";

export const authRoutes = new Elysia({ prefix: "/auth" })
  .post(
    "/register",
    async ({ body, status }) => {
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, body.email));

      if (existingUser) {
        return status("Conflict");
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
    async ({ body, status }) => {
      const [user] = await db
        .select({ id: users.id, password: users.password })
        .from(users)
        .where(eq(users.email, body.email));

      if (!user) {
        return status("Unauthorized", "Login or password incorrect!");
      }

      const passwordMatch = await Bun.password.verify(
        body.password,
        user.password,
      );
      if (!passwordMatch) {
        return status("Unauthorized", "Login or password incorrect!");
      }

      const [accessToken, refreshToken] = await Promise.all([
        new jose.SignJWT()
          .setProtectedHeader({ alg: getJwtConfig().algorithm, typ: "JWT" })
          .setSubject(user.id)
          .setIssuedAt()
          .setAudience(getJwtConfig().audience)
          .setIssuer(getJwtConfig().issuer)
          .setExpirationTime(getJwtConfig().expiration)
          .sign(getJwtConfig().secret),
        await randomBase64String(),
      ]);

      return {
        accessToken,
        refreshToken,
      };
    },
    {
      body: z.object({
        email: z.email(),
        password: z.string().min(8),
      }),
    },
  );

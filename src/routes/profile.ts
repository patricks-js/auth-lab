import { Elysia } from "elysia";
import { authMiddleware } from "@/middlewares/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const profileRoutes = new Elysia({ prefix: "/profile" })
  .use(authMiddleware)
  .guard({ auth: true })
  .get("/me", async ({ userId, status }) => {
    const [userProfile] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));
    if (!userProfile) return status("Not Found");

    return userProfile;
  });

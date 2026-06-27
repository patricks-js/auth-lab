import { db } from "@/db";
import { notes } from "@/db/schema";
import { authMiddleware } from "@/middlewares/auth";
import { eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { z } from "zod";

export const notesRoutes = new Elysia({ prefix: "/notes" })
  .use(authMiddleware)
  .guard({ auth: true })
  .get("/", async ({ userId }) => {
    const allNotes = await db
      .select()
      .from(notes)
      .where(eq(notes.userId, userId));

    return allNotes;
  })
  .post(
    "/",
    async ({ userId, body, status }) => {
      await db.insert(notes).values({
        userId,
        title: body.title,
        content: body.content,
      });

      return status("Created");
    },
    {
      body: z.object({
        title: z.string(),
        content: z.string(),
      }),
    },
  );

import { openapi } from "@elysia/openapi";
import { Elysia } from "elysia";
import { profileRoutes } from "./routes/profile";
import { authRoutes } from "./routes/auth";
import { notesRoutes } from "./routes/notes";

export const app = new Elysia({ prefix: "/api" })
  .use(
    openapi({
      documentation: {
        components: {
          securitySchemes: {
            bearerAuth: {
              type: "http",
              scheme: "bearer",
              bearerFormat: "JWT",
            },
          },
        },
      },
    }),
  )
  .use(authRoutes)
  .use(profileRoutes)
  .use(notesRoutes)
  .get("/status", "OK")
  .listen(3001);

console.log(`Server running at ${app.server?.url}`);

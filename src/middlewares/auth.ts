import { getJwtConfig } from "@/lib/utils";
import { Elysia } from "elysia";
import { jwtVerify } from "jose";

export const authMiddleware = new Elysia({
  name: "auth-middleware",
}).macro({
  auth: {
    async resolve({ headers: { authorization }, status }) {
      if (!authorization) return status("Unauthorized");

      const [_, jwt] = authorization.split(" ");
      if (!jwt) return status("Unauthorized");

      try {
        const { payload } = await jwtVerify(jwt, getJwtConfig().secret, {
          typ: "JWT",
          algorithms: [getJwtConfig().algorithm],
          audience: getJwtConfig().audience,
          issuer: getJwtConfig().issuer,
        });
        if (!payload || !payload.sub) {
          return status("Unauthorized");
        }

        return {
          userId: payload.sub,
        };
      } catch (err) {
        console.log(err);
        return status("Unauthorized");
      }
    },
  },
});

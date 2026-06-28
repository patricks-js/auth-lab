import { jwtConfig } from "@/lib/constants";
import { Elysia } from "elysia";
import { jwtVerify } from "jose";

export const authMiddleware = new Elysia({
  name: "auth-middleware",
}).macro({
  auth: {
    async resolve({ headers: { authorization }, status }) {
      if (!authorization) {
        return status("Unauthorized", {
          message: "Authentication token is missing.",
        });
      }

      const [type, jwt] = authorization.split(" ");
      if (type !== "Bearer" || !jwt) {
        return status("Unauthorized", {
          message: "Incorrenct token format.",
        });
      }

      const { algorithm, audience, issuer, secret } = jwtConfig;

      try {
        const { payload } = await jwtVerify(jwt, secret, {
          typ: "JWT",
          algorithms: [algorithm],
          audience,
          issuer,
        });
        if (!payload.sub) {
          return status("Unauthorized", {
            message: "Invalid token. Subject is missing.",
          });
        }

        return {
          userId: payload.sub,
        };
      } catch (err) {
        console.log(err);
        return status("Unauthorized", {
          message: "Token is invalid or corrupted.",
        });
      }
    },
  },
});

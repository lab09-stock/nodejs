import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthenticatedUser } from "../types/express";

function formatPublicKey(rawKey: string): string {
  return rawKey.replace(/\\n/g, "\n").trim();
}

export function createAuthenticate(rawPublicKey: string) {
  const publicKey = formatPublicKey(rawPublicKey);

  return (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ message: "Token Bearer ausente ou inválido." });
      return;
    }

    const token = authHeader.replace(/^Bearer\s+/i, "").trim();

    try {
      const decoded = jwt.verify(token, publicKey, {
        algorithms: ["RS256"],
      });

      if (typeof decoded !== "object" || decoded === null) {
        res.status(401).json({ message: "Payload do token inválido." });
        return;
      }

      req.user = decoded as AuthenticatedUser;
      next();
    } catch {
      res.status(401).json({ message: "Token inválido ou expirado." });
    }
  };
}

export const authenticate = createAuthenticate(process.env.JWT_PUBLIC_KEY ?? "");

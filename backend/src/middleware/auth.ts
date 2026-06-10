import { Request, Response, NextFunction } from "express";
import { getTokenFromHeader, verifyToken } from "../lib/auth";

export interface AuthRequest extends Request<{ id?: string }> {
  user?: { userId: string; email: string };
}

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = getTokenFromHeader(req);
    if (!token) {
      res.status(401).json({ error: "Unauthorized: No token provided" });
      return;
    }

    const payload = await verifyToken(token);
    req.user = payload;
    next();
  } catch (error) {
    res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
}

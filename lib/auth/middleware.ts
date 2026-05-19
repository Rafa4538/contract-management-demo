import { NextRequest } from "next/server";
import { verifyToken, type TokenPayload } from "./jwt";

export function getAuthUser(req: NextRequest): TokenPayload | null {
  const cookie = req.cookies.get("token")?.value;
  const header = req.headers.get("authorization")?.replace("Bearer ", "");
  const raw = cookie || header;
  if (!raw) return null;
  return verifyToken(raw);
}

export function requireAuth(req: NextRequest): TokenPayload {
  const user = getAuthUser(req);
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export function requireAdmin(req: NextRequest): TokenPayload {
  const user = requireAuth(req);
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}

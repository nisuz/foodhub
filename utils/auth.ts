import jwt from "jsonwebtoken";

interface JwtPayload {
    id: string;
    role?: string;
    iat?: number;
    exp?: number;
  }

export const authenticateUser = (authHeader?: string) => {
  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Unauthorized: missing token");
  }

  const token = authHeader.split(" ")[1];
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET not defined");

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET) as JwtPayload;
    return payload;
  } catch {
    throw new Error("Unauthorized: invalid token");
  }
};

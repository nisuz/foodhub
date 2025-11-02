import jwt, { JwtPayload } from "jsonwebtoken";
import connectToDatabase from "@/database/connection";
import User, { IUser } from "@/database/models/user.schema";

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret";


interface TokenPayload extends JwtPayload {
  id?: string;
  email?: string;
}

function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (typeof decoded === "string") return null;
    return decoded as TokenPayload;
  } catch (err) {
    console.error("verifyToken error:", err);
    return null;
  }
}

export async function getUserFromRequest(req: Request): Promise<IUser | null> {
  const authHeader = req.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1];
  const payload = verifyToken(token);
  if (!payload?.id) return null;

  await connectToDatabase();
  const user = await User.findById(payload.id).select("-password -__v").lean();
  return (user as unknown as IUser) || null;
}

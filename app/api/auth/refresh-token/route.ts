import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Missing or invalid Authorization header" },
        { status: 401 }
      );
    }

    const refreshToken = authHeader.split(" ")[1];
    const secret = process.env.JWT_REFRESH_SECRET;
    const accessSecret = process.env.JWT_SECRET;

    if (!secret || !accessSecret) {
      console.error("Missing JWT secrets in environment variables");
      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }
    const payload = jwt.verify(refreshToken, secret) as { id: string };
    const newAccessToken = jwt.sign({ id: payload.id }, accessSecret, {
      expiresIn: "1h",
    });

    return NextResponse.json({ accessToken: newAccessToken }, { status: 200 });
  } catch (err) {
    console.error("❌ Error refreshing access token:", err);
    return NextResponse.json(
      { message: "Invalid or expired refresh token" },
      { status: 401 }
    );
  }
}

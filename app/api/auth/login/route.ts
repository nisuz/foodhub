import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/database/connection";
import User from "@/database/models/user.schema";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const rewEmail = body.email;
    const rewPassword = body.password;

    const email = typeof rewEmail === "string" ? rewEmail.trim().toLowerCase() : "";
    const password = typeof rewPassword === "string" ? rewPassword.trim() : "";

    const missingFields: string[] = [];
    if (!email) {
      missingFields.push("email");
    }
    if (!password) {
      missingFields.push("password");
    }

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "Invalid email" }, { status: 401 });
    }

    const ispasswordMatch = await bcrypt.compare(password, user.password);
    if (!ispasswordMatch) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      secret,
      {
        expiresIn: "1d",
      }
    );

    return NextResponse.json({
      message: "Login successful",
      data: token,
    }, { status: 200 });
  } catch (error) {
    console.error("❌ Login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

// src/app/api/auth/reset-password/route.ts
import connectToDatabase from "@/database/connection";
import bcrypt from "bcrypt";
import User from "@/database/models/user.schema";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { sendEmail } from "@/utils/sendEmail";

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

interface JwtPayload {
  id?: string;
  type?: string;
  iat?: number;
  exp?: number;
}

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Missing or invalid Authorization header" },
        { status: 401 }
      );
    }
    const resetToken = authHeader.split(" ")[1];

    const rewEmail = body.email;
    const rewPassword = body.password;
    const rewConfirmPassword = body.confirmPassword;

    const email = typeof rewEmail === "string" ? rewEmail.trim().toLowerCase() : "";
    const newPassword = typeof rewPassword === "string" ? rewPassword.trim() : "";
    const confirmPassword = typeof rewConfirmPassword === "string" ? rewConfirmPassword.trim() : "";

    const missingFields: string[] = [];
    if (!email) missingFields.push("email");
    if (!newPassword) missingFields.push("password");
    if (!confirmPassword) missingFields.push("confirmPassword");

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New password and confirmPassword are not the same" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error("JWT_SECRET is not defined");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    let payload: JwtPayload | null = null;
    try {
      const decoded = jwt.verify(resetToken, secret) as JwtPayload;
      payload = decoded;
    } catch (err) {
      console.error("Error verifying reset token:", err);
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 401 }
      );
    }

    if (!payload || payload.type !== "otp_reset" || !payload.id) {
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 401 }
      );
    }

    const user = await User.findById(payload.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.email.toLowerCase() !== email) {
      return NextResponse.json(
        { error: "Token does not match user" },
        { status: 401 }
      );
    }

    const hashedPw = await bcrypt.hash(newPassword, SALT_ROUNDS);
    user.password = hashedPw;
    user.passwordOtp = null;
    user.passwordOtpExpiresAt = null;
    user.otpLastSentAt = null;
    user.otpResendCount = 0;
    user.otpAttempts = 0;
    user.isOtpVerified = false;
    await user.save();

    try {
      await sendEmail({
        email: user.email,
        subject: "Your password has been changed",
        message:
          "This is a confirmation that your account password was successfully changed. If you did not perform this action, please contact support immediately.",
      });
    } catch (error) {
      console.error("❌ Failed to send confirmation email:", error);
    }

    return NextResponse.json(
      { message: "Password reset successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error resetting password:", error);
    return NextResponse.json(
      { error: "Error resetting password" },
      { status: 500 }
    );
  }
}

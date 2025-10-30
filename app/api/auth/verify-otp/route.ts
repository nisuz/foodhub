import jwt from "jsonwebtoken";
import connectToDatabase from "@/database/connection";
import User from "@/database/models/user.schema";
import { hashOtp, isOtpExpired } from "@/utils/otpUtils";
import { NextResponse } from "next/server";

// Read OTP settings from environment variables
const OTP_MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS);
const RESET_TOKEN_EXPIRES_MIN = Number(process.env.OTP_RESET_TOKEN_EXPIRES_MIN);

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const rewEmail = body.email;
    const rewOtp = body.otp;

    const email = typeof rewEmail === "string" ? rewEmail.trim().toLowerCase() : "";
    const otp = typeof rewOtp === "string" ? rewOtp.trim() : "";

    const missingFields: string[] = [];
    if (!email) {
      missingFields.push("email");
    }
    if (!otp) {
      missingFields.push("otp");
    }

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.passwordOtp || !user.passwordOtpExpiresAt) {
      return NextResponse.json(
        { error: "No OTP requested. Please request an OTP first." },
        { status: 404 }
      );
    }

    if ((user.otpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
      user.passwordOtp = null;
      user.passwordOtpExpiresAt = null;
      user.otpAttempts = 0;
      await user.save();

      return NextResponse.json(
        { error: "Too many failed attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    if (isOtpExpired(user.passwordOtpExpiresAt)) {
      user.passwordOtp = null;
      user.passwordOtpExpiresAt = null;
      user.otpAttempts = 0;
      await user.save();

      return NextResponse.json(
        { error: "OTP has expired. Please request a new OTP." },
        { status: 429 }
      );
    }

    const hashedProvided = hashOtp(String(otp));
    if (hashedProvided !== user.passwordOtp) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      await user.save();

      const attemptsLeft = Math.max(
        0,
        OTP_MAX_ATTEMPTS - (user.otpAttempts || 1)
      );

      return NextResponse.json(
        { error: `Invalid OTP. You have ${attemptsLeft} attempts left.` },
        { status: 401 }
      );
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    user.isOtpVerified = true;
    user.passwordOtp = null;
    user.passwordOtpExpiresAt = null;
    user.otpAttempts = 0;
    await user.save();

    const resetToken = jwt.sign({ id: user._id, type: "otp_reset" }, secret, {
      expiresIn: `${RESET_TOKEN_EXPIRES_MIN}m`,
    });

    return NextResponse.json(
      { message: "OTP verified successfully", resetToken },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return NextResponse.json(
      { error: "Failed to verify OTP" },
      { status: 500 }
    );
  }
}
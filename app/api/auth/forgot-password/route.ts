import connectToDatabase from "@/database/connection";
import User from "@/database/models/user.schema";
import { generateOtp, hashOtp } from "@/utils/otpUtils";
import { sendEmail } from "@/utils/sendEmail";
import { NextResponse } from "next/server";

// Read OTP settings from environment variables
const OTP_LENGTH = Number(process.env.OTP_LENGTH);
const OTP_EXPIRES_MIN = Number(process.env.OTP_EXPIRES_MIN);
const OTP_RESEND_COOLDOWN_SEC = Number(process.env.OTP_RESEND_COOLDOWN_SEC);
const OTP_MAX_RESENDS = Number(process.env.OTP_MAX_RESENDS);

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const rewEmail = body.email;
    const email = typeof rewEmail === "string" ? rewEmail.trim().toLowerCase() : "";

    const missingFields: string[] = [];
    if (!email) {
      missingFields.push("email");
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

    const now = Date.now();

    if (user.otpLastSentAt) {
      const lastSent = new Date(user.otpLastSentAt).getTime();
      if (now - lastSent < OTP_RESEND_COOLDOWN_SEC * 1000) {
        const waitTime = Math.ceil(
          (OTP_RESEND_COOLDOWN_SEC * 1000 - (now - lastSent)) / 1000
        );
        return NextResponse.json(
          { error: `Please wait ${waitTime} seconds before resending OTP` },
          { status: 429 }
        );
      }
    }

    if ((user.otpResendCount || 0) >= OTP_MAX_RESENDS) {
      return NextResponse.json(
        { error: "OTP resend limit exceeded" },
        { status: 429 }
      );
    }

    const otpPlain = generateOtp(OTP_LENGTH);
    const hashed = hashOtp(otpPlain);
    const expiresAt = new Date(Date.now() + OTP_EXPIRES_MIN * 60 * 1000);

    user.passwordOtp = hashed;
    user.passwordOtpExpiresAt = expiresAt;
    user.otpLastSentAt = new Date();
    user.otpResendCount = (user.otpResendCount || 0) + 1;
    user.otpAttempts = 0;
    user.isOtpVerified = false;
    await user.save();

    try {
      await sendEmail({
        email: user.email,
        subject: "Yur Password Reset OTP",
        message: `Your OTP is ${otpPlain}. It will expire in ${OTP_EXPIRES_MIN} minute(s). If you did not request this, please ignore this email.`,
      });
    } catch (error) {
      user.passwordOtp = null;
      user.passwordOtpExpiresAt = null;
      user.otpLastSentAt = null;
      user.otpResendCount = Math.max(0, (user.otpResendCount || 1) - 1);
      await user.save();

      console.error("❌ Error sending email:", error);
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "OTP sent successfully" }, { status: 200 });
  } catch (error) {
    console.error("❌ Error sending OTP:", error);
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
  }
}

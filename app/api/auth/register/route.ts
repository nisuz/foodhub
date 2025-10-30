import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import connectToDatabase from "@/database/connection";
import User from "@/database/models/user.schema";

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const rewUsername = body.username;
    const rewEmail = body.email;
    const rewPassword = body.password;

    const username = typeof rewUsername === "string" ? rewUsername.trim() : "";
    const email = typeof rewEmail === "string" ? rewEmail.trim().toLowerCase() : "";
    const password = typeof rewPassword === "string" ? rewPassword.trim() : "";

    const missingFields: string[] = [];
    if (!username) {
      missingFields.push("username");
    }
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

    const gmailRegex = /^[\w.+-]+@gmail\.com$/i;
    if (!gmailRegex.test(email)) {
      return NextResponse.json(
        { message: "Only Gmail addresses are allowed (e.g. user@gmail.com)" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 409 }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await User.create({
      username,
      email,
      password: hashedPassword,
    });

    return NextResponse.json(
      { message: "User registered successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("MongoDB connection error:", error);
    return NextResponse.json(
      { error: "Failed to connect to database" },
      { status: 500 }
    );
  }
}
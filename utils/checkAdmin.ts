import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import User from "@/database/models/user.schema";
import connectToDatabase from "@/database/connection";


const JWT_SECRET = process.env.JWT_SECRET || "changeme";

export async function checkAdmin() {
  // 1️⃣ Read the token from cookies
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value; // make sure your login sets a cookie named "token"

  if (!token) {
    return { ok: false, message: "Not logged in" };
  }

  try {
    // 2️⃣ Verify the token
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };

    // 3️⃣ Check the user in DB
    await connectToDatabase();
    const user = await User.findById(decoded.id);

    if (!user) {
      return { ok: false, message: "User not found" };
    }

    // 4️⃣ Check role
    if (user.role !== "admin") {
      return { ok: false, message: "You are not authorized to do this" };
    }

    return { ok: true, user };
  } catch (error) {
    console.log(error);
    return { ok: false, message: "Invalid or expired token" };
  }
}

import bcrypt from "bcrypt";
import User from "@/database/models/user.schema";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;

const adminSeeder = async () => {
  try {
    if (!ADMIN_PASSWORD) {
      console.warn("⚠️  ADMIN_PASSWORD env var is not set. Seeder will not create an admin.");
      return null;
    }

    const existing = await User.findOne({ email: ADMIN_EMAIL }).lean();
    if (existing) {
      console.log("ℹ️  Admin already exists:", existing.email);
      return existing;
    }

    const saltRounds = 10;
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, saltRounds);

    const adminDoc = {
      username: ADMIN_USERNAME,
      email: ADMIN_EMAIL,
      password: hashed,
      role: "admin",
    };

    const admin = await User.create(adminDoc);
    console.log("✅ Created admin:", admin.email);
    return admin;
  } catch (error) {
    console.error("❌ Error creating admin:", error);
    return null;
  }
};

export default adminSeeder;

import connectToDatabase from "@/database/connection";

export async function GET() {
  try {
    await connectToDatabase();
    return Response.json({ ok: true, message: "Connected successfully!" });
  } catch (err) {
    console.error("MongoDB connection error:", err);
    return Response.json(
      { ok: false, error: "Failed to connect to database" },
      { status: 500 }
    );
  }
}

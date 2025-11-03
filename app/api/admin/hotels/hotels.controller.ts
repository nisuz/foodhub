import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

import type { IUser } from "@/database/models/user.schema";
import { Role } from "@/database/models/user.schema";
import { getUserFromRequest } from "@/middleware/isAuthenticated";
import Hotel from "@/database/models/hotel.schema";

const ALLOWED_FILE_TYPES = new Set(["image/jpg", "image/jpeg", "image/png"]);
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

async function saveFiles(files: File[]) {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });

  const savedFiles = [];

  for (const file of files) {
    if (!ALLOWED_FILE_TYPES.has(file.type)) {
      throw new Error(`Unsupported file type: ${file.type}`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const originalName = (file as any).name ?? `upload-${Date.now()}`;
    const uniqueSuffix = `${Date.now()}-${crypto
      .randomBytes(6)
      .toString("hex")}`;
    const sanitizedFileName = originalName.replace(/\s+/g, "_");
    const savedName = `${uniqueSuffix}-${sanitizedFileName}`;
    const fullPath = path.join(UPLOADS_DIR, savedName);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(fullPath, buffer);

    savedFiles.push({
      originalName,
      savedName,
      relativePath: `/uploads/${savedName}`,
    });
  }

  return savedFiles;
}

export async function createHotel( req: Request | NextRequest ): Promise<Response> {
  try {
    const user = (await getUserFromRequest(req as Request)) as IUser | null;
    if (!user) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 }
      );
    }
    if (user.role !== Role.ADMIN) {
      return NextResponse.json(
        { message: "You do not have permission to perform this action" },
        { status: 403 }
      );
    }

    const formData = await (req as Request).formData();

    const name = formData.get("name")?.toString() ?? null;
    const city = formData.get("city")?.toString() ?? null;
    const country = formData.get("country")?.toString() ?? null;
    const address = formData.get("address")?.toString() ?? null;
    const amenitiesRaw = formData.get("amenities")?.toString() ?? "";
    const amenities = amenitiesRaw.split(",").map((a) => a.trim()).filter(Boolean);

    const files: File[] = [
      ...formData.getAll("photos"),
      ...formData.getAll("photo"),
    ].filter(Boolean) as File[];

    const missingFields: string[] = [];
    if (!name) missingFields.push("name");
    if (!city) missingFields.push("city");
    if (!country) missingFields.push("country");
    if (!address) missingFields.push("address");
    if (amenities.length === 0) missingFields.push("amenities");
    if (files.length === 0) missingFields.push("photos");

    if (missingFields.length > 0) {
      return NextResponse.json(
        { message: `Missing required field(s): ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    const savedFiles = await saveFiles(files);

    const hotelData = {
      name,
      location: { city, country, address },
      amenities,
      photos: savedFiles.map((f) => f.relativePath),
    };

    const newHotel = await Hotel.create(hotelData);

    if (!newHotel) {
      return NextResponse.json(
        { message: "Failed to create hotel" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Hotel created successfully",
        hotel: newHotel,
        uploadedFiles: savedFiles,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating hotel:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}

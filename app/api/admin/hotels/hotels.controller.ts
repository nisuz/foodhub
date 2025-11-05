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

export async function getAllHotelsByAdmin( req: Request | NextRequest ): Promise<Response> {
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

    const hotels = await Hotel.find().select("-__v");

    if (!hotels || hotels.length === 0) {
      return NextResponse.json(
        { message: "No hotels found !!", data: [] },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Hotels fetched successfully !!", data: hotels },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Something went wrong!!" },
      { status: 500 }
    );
  }
}

export async function editHotel(id: string, req: Request): Promise<Response> {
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

    const oldData = await Hotel.findById(id);
    if (!oldData) {
      return NextResponse.json({ message: "Hotel not found" }, { status: 404 });
    }

    const formData = await (req as Request).formData();

    const name = formData.get("name")?.toString() ?? null;
    const city = formData.get("city")?.toString() ?? null;
    const country = formData.get("country")?.toString() ?? null;
    const address = formData.get("address")?.toString() ?? null;
    const amenitiesRaw = formData.get("amenities")?.toString() ?? null;
    const amenities = amenitiesRaw
      ? amenitiesRaw
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean)
      : null;

    const files: File[] = [
      ...formData.getAll("photos"),
      ...formData.getAll("photo"),
    ].filter(Boolean) as File[];

    const updateData: Partial<{
      name: string;
      location: { city?: string; country?: string; address?: string };
      amenities: string[];
      photos: string[];
    }> = {};

    if (name) updateData.name = name;

    const locationUpdates: {
      city?: string;
      country?: string;
      address?: string;
    } = {};
    if (city) locationUpdates.city = city;
    if (country) locationUpdates.country = country;
    if (address) locationUpdates.address = address;
    if (Object.keys(locationUpdates).length > 0) {
      updateData.location = {
        ...(oldData.location || oldData.location || {}),
        ...locationUpdates,
      };
    }

    if (amenities !== null) {
      updateData.amenities = amenities;
    }

    if (files.length > 0) {
      const savedFiles = await saveFiles(files);
      const newPhotoPaths = savedFiles.map((f) => f.relativePath);
      updateData.photos = newPhotoPaths;

      if (Array.isArray(oldData.photos) && oldData.photos.length > 0) {
        for (const photoPath of oldData.photos) {
          try {
            const normalized = photoPath.replace(/^\/+/, "");
            const fullPath = path.join(process.cwd(), "public", normalized);
            await fs.unlink(fullPath).catch((err) => {
              if (err?.code && err.code !== "ENOENT") {
                console.error(`Failed to delete old file ${fullPath}:`, err);
              }
            });
          } catch (err) {
            console.error("Error while deleting old photo:", err);
          }
        }
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { message: "No update fields provided" },
        { status: 400 }
      );
    }

    const updatedHotel = await Hotel.findByIdAndUpdate(id, updateData, {
      new: true,
    }).select("-__v");

    if (!updatedHotel) {
      return NextResponse.json(
        { message: "Failed to update hotel" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Hotel updated successfully",
        hotel: updatedHotel,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error editing hotel:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function deleteHotel(id: string, req: Request) {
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

    const hotel = await Hotel.findById(id);
    if (!hotel) {
      return NextResponse.json({ message: "Hotel not found" }, { status: 404 });
    }

    if (Array.isArray(hotel.photos) && hotel.photos.length > 0) {
      for (const photoPath of hotel.photos) {
        try {
          const normalized = photoPath.replace(/^\/+/, ""); 
          const fullPath = path.join(process.cwd(), "public", normalized);
          await fs.unlink(fullPath).catch((err) => {
            if (err?.code !== "ENOENT") {
              console.error(`Failed to delete file ${fullPath}:`, err);
            }
          });
        } catch (err) {
          console.error("Error deleting photo file:", err);
        }
      }
    }

    await Hotel.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Hotel deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Something went wrong!!" },
      { status: 500 }
    );
  }
}
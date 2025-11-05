import { NextRequest } from "next/server";
import { createHotel, getAllHotelsByAdmin } from "./hotels.controller";

export async function POST(request: Request) {
  return createHotel(request);
}

export async function GET(request: NextRequest) {
  return getAllHotelsByAdmin(request);
}


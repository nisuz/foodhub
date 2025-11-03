import { createHotel } from "./hotels.controller";

export async function POST(request: Request) {
  return createHotel(request);
}

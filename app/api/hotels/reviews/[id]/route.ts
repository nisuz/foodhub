import { createReviewByHotelId } from "../../hotels.controller";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const { id } = await params;
  return createReviewByHotelId(request, id);
}

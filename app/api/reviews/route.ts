import { NextRequest } from "next/server";
import { createReview, getAllReviews } from "./review.controller";

export async function POST(req: NextRequest) {
    return createReview(req)
  }

  export async function GET() {
    return getAllReviews()
  }
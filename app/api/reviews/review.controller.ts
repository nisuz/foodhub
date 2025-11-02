import connectToDatabase from "@/database/connection";
import Review from "@/database/models/review.schema";
import { getUserFromRequest } from "@/middleware/isAuthenticated";
import { NextRequest, NextResponse } from "next/server";

export async function createReview(req: NextRequest) {
  try {
    await connectToDatabase();

    const body = await req.json();
    const { userId, hotelId, rating, comment } = body;

    const missingFields: string[] = [];
    if (!userId) missingFields.push("userId");
    if (!hotelId) missingFields.push("hotelId");
    if (!rating) missingFields.push("rating");
    if (!comment) missingFields.push("comment");

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    const parsedRating =
      typeof rating === "number" && rating >= 1 && rating <= 5 ? rating : null;
    const parsedComment = typeof comment === "string" ? comment.trim() : "";

    if (!parsedRating) {
      return NextResponse.json(
        { error: "Rating must be a number between 1 and 5" },
        { status: 400 }
      );
    }

    const review = await Review.create({
      user: userId,
      hotel: hotelId,
      rating: parsedRating,
      comment: parsedComment,
    });

    return NextResponse.json(
      {
        message: "✅ Review created successfully!",
        data: review,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ Error creating review:", error);
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}

export async function getAllReviews() {
  try {
    await connectToDatabase();
    const reviews = await Review.find()
      .populate("user", "username")
      .populate("hotel", "name")
      .select("-__v");

    if (!reviews || reviews.length === 0) {
      return NextResponse.json(
        { message: "No reviews found!", data: [] },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Reviews fetched successfully!", data: reviews },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { message: "Something went wrong!" },
      { status: 500 }
    );
  }
}

export async function editReview(req: Request, id: string) {
  try {
    await connectToDatabase();

    const user = await getUserFromRequest(req);
    if (!user || !user._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { rating, comment } = body;

    const review = await Review.findById(id);

    if (!review) {
      return NextResponse.json(
        { message: "Review not found !!", data: [] },
        { status: 404 }
      );
    }

    if (review.user.toString() !== user._id.toString()) {
      return NextResponse.json(
        { message: "You are not authorized to edit this review" },
        { status: 403 }
      );
    }

    const updatedReview = await Review.findByIdAndUpdate(
      id,
      { rating, comment },
      { new: true, select: "_id rating comment" }
    );

    if (!updatedReview) {
      return NextResponse.json(
        { message: "Review not found !!", data: [] },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Review updated successfully !!", data: updatedReview },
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

export async function deleteReview(req: Request, id: string) {
  try {
    await connectToDatabase();

    const user = await getUserFromRequest(req);
    if (!user || !user._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const review = await Review.findById(id);
    if (!review) {
      return NextResponse.json(
        { message: "Review not found !!", data: [] },
        { status: 404 }
      );
    }

    if (review.user.toString() !== user._id.toString()) {
      return NextResponse.json(
        { message: "You are not authorized to delete this review" },
        { status: 403 }
      );
    }

    await Review.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Review deleted successfully !!" },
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

export async function getReviewByHotelId(id: string) {
  try {
    await connectToDatabase();
    const reviews = await Review.find({ hotel: id })
      .populate("user", "username")
      .populate("hotel", "name")
      .select("-__v");

    if (!reviews || reviews.length === 0) {
      return NextResponse.json(
        { message: "No reviews found!", data: [] },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Reviews fetched successfully!", data: reviews },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { message: "Something went wrong!" },
      { status: 500 }
    );
  }
}
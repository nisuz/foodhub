import connectToDatabase from "@/database/connection";
import Hotel from "@/database/models/hotel.schema";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Review from "@/database/models/review.schema";
import { getUserFromRequest } from "@/middleware/isAuthenticated";

export async function getAllHotels() {
  try {
    await connectToDatabase();
    const hotel = await Hotel.find().select("-__v");
    if (!hotel || hotel.length === 0) {
      return Response.json(
        { message: "No hotels found !!", data: [] },
        { status: 404 }
      );
    }
    return Response.json(
      { message: "Hotels fetched successfully !!", data: hotel },
      { status: 200 }
    );
  } catch (error) {
    console.log(error);
    return Response.json(
      { messsage: "Something went wrong!!" },
      { status: 500 }
    );
  }
}

export async function getSingleHotel(id: string) {
  try {
    await connectToDatabase();
    const hotel = await Hotel.findById(id).select("-__v");

    if (!hotel) {
      return Response.json(
        { message: "Hotel not found !!", data: [] },
        { status: 404 }
      );
    }
    return Response.json(
      { message: "Hotel fetched successfully !!", data: hotel },
      { status: 200 }
    );
  } catch (error) {
    console.log(error);
    return Response.json(
      { messsage: "Something went wrong!!" },
      { status: 500 }
    );
  }
}

export async function getAmenities(id: string) {
  try {
    await connectToDatabase();
    const amenities = await Hotel.findById(id).select("amenities");

    if (!amenities) {
      return Response.json(
        { message: "Amenities not found !!", data: [] },
        { status: 404 }
      );
    }
    return Response.json(
      { message: "Amenities fetched successfully !!", data: amenities },
      { status: 200 }
    );
  } catch (error) {
    console.log(error);
    return Response.json(
      { messsage: "Something went wrong!!" },
      { status: 500 }
    );
  }
}

export async function getPhotos(id: string) {
  try {
    await connectToDatabase();
    const photo = await Hotel.findById(id).select("photos");

    if (!photo) {
      return Response.json(
        { message: "Photo not found !!", data: [] },
        { status: 404 }
      );
    }
    return Response.json(
      { message: "Photo fetched successfully !!", data: [photo] },
      { status: 200 }
    );
  } catch (error) {
    console.log(error);
    return Response.json(
      { messsage: "Something went wrong!!" },
      { status: 500 }
    );
  }
}

export async function createReviewByHotelId( request: Request, id : string) {
  try {
    await connectToDatabase();
    const hotelId = id
    if (!hotelId || !mongoose.Types.ObjectId.isValid(hotelId)) {
      return NextResponse.json({ error: "Invalid hotel id" }, { status: 400 });
    }

    const user = await getUserFromRequest(request);
    if (!user || !user._id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = String(user._id);

    const body = await request.json().catch(() => ({}));
    const rating = typeof body.rating === "number" ? body.rating : Number(body.rating);
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be 1-5" },
        { status: 400 }
      );
    }
    if (!comment) {
      return NextResponse.json({ error: "Comment required" }, { status: 400 });
    }

    await connectToDatabase();
    const hotelExists = await Hotel.exists({ _id: hotelId });
    if (!hotelExists) {
      return NextResponse.json({ error: "Hotel not found" }, { status: 404 });
    }
    const existing = await Review.findOne({
      user: userId,
      hotel: hotelId,
    })
    if (existing) {
      return NextResponse.json(
        { error: "You already reviewed this hotel" },
        { status: 409 }
      );
    }

    const review = await Review.create({
      user: userId,
      hotel: hotelId,
      rating,
      comment,
    });

    return NextResponse.json(
      { message: "Review created", data: review },
      { status: 201 }
    );
  } catch (err) {
    console.error("createReviewByHotelId error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
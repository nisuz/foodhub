import connectToDatabase from "@/database/connection";
import Hotel from "@/database/models/hotel.schema";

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

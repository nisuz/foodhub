import mongoose, { Document, Schema, Model } from "mongoose";

export interface ILocation {
  city: string;
  country: string;
  address: string;
}

export interface IHotel extends Document {
  name: string;
  location: ILocation;
  amenities: string[];
  photos: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const locationSchema = new Schema<ILocation>(
  {
    city: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const hotelSchema = new Schema<IHotel>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: locationSchema,
      required: true,
    },
    amenities: [
      {
        type: String,
        trim: true,
      },
    ],
    photos: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Hotel: Model<IHotel> =
  mongoose.models.Hotel || mongoose.model<IHotel>("Hotel", hotelSchema);

export default Hotel;

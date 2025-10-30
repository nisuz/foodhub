// src/models/User.ts
import mongoose, { Document, Schema, Model } from "mongoose";

export enum Role {
  USER = "user",
  ADMIN = "admin",
}

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: Role;
  passwordOtp?: string | null;
  passwordOtpExpiresAt?: Date | null;
  otpLastSentAt?: Date | null;
  otpResendCount: number;
  otpAttempts: number;
  isOtpVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: [Role.USER, Role.ADMIN],
      default: Role.USER,
    },
    passwordOtp: {
      type: String,
      default: null,
    },
    passwordOtpExpiresAt: {
      type: Date,
      default: null,
    },
    otpLastSentAt: {
      type: Date,
      default: null,
    },
    otpResendCount: {
      type: Number,
      default: 0,
    },
    otpAttempts: {
      type: Number,
      default: 0,
    },
    isOtpVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);


const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export default User;

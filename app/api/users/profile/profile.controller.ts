import connectToDatabase from "@/database/connection";
import User from "@/database/models/user.schema";

export async function getAllUsers() {
  try {
    await connectToDatabase();
    const users = await User.find({ role: "user" }).select([
      "-password",
      "-passwordOtp",
      "-passwordOtpExpiresAt",
      "-otpLastSentAt",
      "-otpResendCount",
      "-otpAttempts",
      "-isOtpVerified",
      "-__v",
    ]);
    if (!users || users.length === 0) {
      return Response.json(
        { message: "No users found !!", data: [] },
        { status: 404 }
      );
    }
    return Response.json(
      { message: "Users fetched successfully !!", data: users },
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

export async function deleteUser(req: Request, id: string) {
  try {
    await connectToDatabase();
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return Response.json(
        { message: "User not found !!", data: [] },
        { status: 404 }
      );
    }
    return Response.json(
      { message: "User deleted successfully !!" },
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

export async function editUser(req: Request, id: string) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const user = await User.findById(id);

    if (!user) {
      return Response.json(
        { message: "User not found !!", data: [] },
        { status: 404 }
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        username: body.username,
        email: body.email,
      },
      {
        new: true,
        select: "_id username email",
      }
    );

    if (!updatedUser) {
      return Response.json(
        { message: "User not found !!", data: [] },
        { status: 404 }
      );
    }

    return Response.json(
      {
        message: "User updated successfully !!",
        data: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return Response.json({ message: error.message }, { status: 500 });
    }
  }
}

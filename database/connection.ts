import adminSeeder from "@/seed/seedAdmin";
import hotelSeeder from "@/seed/seedHotels";
import mongoose from "mongoose";

const mongooseUri = process.env.MONGO_URI

if(!mongooseUri){
    throw new Error("You must provide Mongodb Connection String")
}

const connectToDatabase = async ()=>{
    if(mongoose.connection.readyState === 1){
        console.log("Database already connected!!")
        return;
    }
    try {
        await mongoose.connect(mongooseUri)
        console.log("✅ Database connected successfully!!")
        adminSeeder()
        hotelSeeder()
    } catch (error) {
        console.log("❌ MongoDB connection:",error)
    }
}

export default connectToDatabase
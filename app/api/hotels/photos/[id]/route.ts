import connectToDatabase from "@/database/connection"
import { getPhotos } from "../../hotels.controller"

export async function GET(req:Request,{params} : {params : {id : string}}){
    await connectToDatabase()
    const {id} = await params
    return getPhotos(id)
}
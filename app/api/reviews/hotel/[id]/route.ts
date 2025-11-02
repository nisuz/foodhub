import { getReviewByHotelId } from "../../review.controller";

export async function GET(req:Request,{params} : {params : {id : string}}){
    const {id} = await params
    return getReviewByHotelId(id)
}
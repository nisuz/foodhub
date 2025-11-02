import { deleteReview, editReview } from "../review.controller"

export async function PUT(request:Request,{params} : {params : {id : string}}){
    const {id} = await params
    return editReview(request,id)
}

export async function DELETE(request:Request,{params} : {params : {id : string}}){
    const {id} = await params
    return deleteReview(request,id)
}
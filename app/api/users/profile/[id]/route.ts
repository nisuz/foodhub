import { deleteUser, editUser } from "../profile.controller"

export async function DELETE(request:Request,{params} : {params : {id : string}}){
    const {id} = await params
    return deleteUser(request,id)
}

export async function PUT(request:Request,{params} : {params : {id : string}}){
    const {id} = await params
    return editUser(request,id)
}
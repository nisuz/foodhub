import { getAllUsers } from "./profile.controller";

export async function GET(){    
    return getAllUsers()
}
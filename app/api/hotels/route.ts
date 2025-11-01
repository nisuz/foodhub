import { getAllHotels } from "./hotels.controller";

export async function GET(){    
    return getAllHotels()
}

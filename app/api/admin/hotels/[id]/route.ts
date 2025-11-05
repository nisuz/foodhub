import { deleteHotel, editHotel } from "../hotels.controller";

export async function PUT( request: Request, { params }: { params: { id: string } }) {
  const { id } = await params;
  return editHotel(id, request);
}

export async function DELETE( request: Request, { params }: { params: { id: string } }) {
  const { id } = await params;
  return deleteHotel(id, request);
}

import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { RoomForm } from "@/components/admin/room-form"

async function getRoom(id: string) {
  if (id === "new") return null
  
  const supabase = await createClient()
  const { data } = await supabase
    .from("rooms")
    .select("*")
    .eq("id", id)
    .single()
  
  return data
}

export default async function EditRoomPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const room = await getRoom(id)
  
  if (id !== "new" && !room) {
    notFound()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-serif text-foreground">
          {room ? "Edit Room" : "Add New Room"}
        </h1>
        <p className="text-muted-foreground">
          {room ? `Editing ${room.name}` : "Create a new room listing"}
        </p>
      </div>

      <RoomForm room={room} />
    </div>
  )
}

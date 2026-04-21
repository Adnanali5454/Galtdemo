import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Plus, Edit, Trash2, Eye, EyeOff, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DeleteButton } from "@/components/admin/delete-button"

async function getRooms() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("rooms")
    .select("*")
    .order("display_order", { ascending: true })
  return data || []
}

export default async function AdminRoomsPage() {
  const rooms = await getRooms()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif text-foreground">Rooms</h1>
          <p className="text-muted-foreground">Manage your hotel rooms and suites</p>
        </div>
        <Link href="/admin/rooms/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Room
          </Button>
        </Link>
      </div>

      {/* Rooms Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left text-sm font-medium text-muted-foreground px-6 py-4">Room</th>
                <th className="text-left text-sm font-medium text-muted-foreground px-6 py-4">Price</th>
                <th className="text-left text-sm font-medium text-muted-foreground px-6 py-4">Guests</th>
                <th className="text-left text-sm font-medium text-muted-foreground px-6 py-4">Status</th>
                <th className="text-left text-sm font-medium text-muted-foreground px-6 py-4">Featured</th>
                <th className="text-right text-sm font-medium text-muted-foreground px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rooms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="text-muted-foreground">
                      <p className="text-lg font-medium">No rooms yet</p>
                      <p className="text-sm mt-1">Get started by adding your first room.</p>
                      <Link href="/admin/rooms/new" className="inline-block mt-4">
                        <Button size="sm" className="gap-2">
                          <Plus className="h-4 w-4" />
                          Add Room
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                rooms.map((room) => (
                  <tr key={room.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-12 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                          {room.featured_image ? (
                            <img
                              src={room.featured_image}
                              alt={room.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                              No image
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{room.name}</p>
                          <p className="text-sm text-muted-foreground">{room.bed_type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-foreground">
                      {room.price_from ? `$${room.price_from}/night` : "-"}
                    </td>
                    <td className="px-6 py-4 text-foreground">
                      {room.max_guests || "-"}
                    </td>
                    <td className="px-6 py-4">
                      {room.is_published ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 text-green-600 text-xs font-medium rounded-full">
                          <Eye className="h-3 w-3" />
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-muted text-muted-foreground text-xs font-medium rounded-full">
                          <EyeOff className="h-3 w-3" />
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {room.is_featured && (
                        <Star className="h-4 w-4 text-primary fill-primary" />
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/admin/rooms/${room.id}`}>
                          <Button variant="ghost" size="sm" className="gap-2">
                            <Edit className="h-4 w-4" />
                            Edit
                          </Button>
                        </Link>
                        <DeleteButton
                          table="rooms"
                          id={room.id}
                          name={room.name}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

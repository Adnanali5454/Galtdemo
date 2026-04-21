import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PageEditForm } from "@/components/admin/page-edit-form"

async function getPage(id: string) {
  const supabase = await createClient()
  const { data } = await supabase.from("pages").select("*").eq("id", id).maybeSingle()
  return data
}

export default async function AdminEditPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const page = await getPage(id)
  if (!page) notFound()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/pages">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-serif text-foreground">Edit Page</h1>
            <p className="text-muted-foreground text-sm">
              <code className="bg-muted px-2 py-0.5 rounded text-xs">/{page.slug}</code>
            </p>
          </div>
        </div>
        <Link href={`/${page.slug}`} target="_blank" rel="noopener noreferrer">
          <Button variant="outline" size="sm" className="gap-2">
            <ExternalLink className="h-4 w-4" />
            View on site
          </Button>
        </Link>
      </div>

      <PageEditForm page={page} />
    </div>
  )
}

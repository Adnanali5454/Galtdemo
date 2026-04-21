import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Edit, Eye, EyeOff, ExternalLink, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"

async function getPages() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("pages")
    .select("id, slug, title, hero_image, is_published, updated_at")
    .order("slug", { ascending: true })
  return data || []
}

export default async function AdminPagesIndex() {
  const pages = await getPages()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif text-foreground">Pages</h1>
          <p className="text-muted-foreground">
            {pages.length} page{pages.length === 1 ? "" : "s"} managed by the CMS.
            Edit hero, blocks, SEO metadata.
          </p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pages.map((p) => (
                <tr key={p.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {p.hero_image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.hero_image}
                          alt=""
                          className="h-10 w-14 rounded object-cover bg-muted"
                        />
                      ) : (
                        <div className="h-10 w-14 rounded bg-muted flex items-center justify-center">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                      <code className="text-xs bg-muted px-2 py-1 rounded">/{p.slug}</code>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground">{p.title}</td>
                  <td className="px-4 py-3">
                    {p.is_published ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-600">
                        <Eye className="h-3 w-3" />
                        Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <EyeOff className="h-3 w-3" />
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {p.updated_at ? new Date(p.updated_at).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex"
                      >
                        <Button variant="ghost" size="sm" title="View on site">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/admin/pages/${p.id}`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

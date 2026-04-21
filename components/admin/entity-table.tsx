"use client"

import Link from "next/link"
import { Edit, Eye, EyeOff, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DeleteButton } from "@/components/admin/delete-button"
import type { EntityConfig } from "@/lib/admin/entity-configs"

type Row = Record<string, unknown> & { id: string }

export function EntityTable({
  entityKey,
  config,
  rows,
}: {
  entityKey: string
  config: EntityConfig
  rows: Row[]
}) {
  function fmt(v: unknown): string {
    if (v === null || v === undefined) return "—"
    if (typeof v === "boolean") return v ? "✓" : "—"
    if (typeof v === "string") return v.length > 60 ? v.slice(0, 60) + "…" : v
    if (v instanceof Date) return v.toLocaleDateString()
    if (typeof v === "object") return JSON.stringify(v).slice(0, 40) + "…"
    return String(v)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif text-foreground">{config.title}</h1>
          <p className="text-muted-foreground text-sm">
            {rows.length} {rows.length === 1 ? config.singular.toLowerCase() : config.title.toLowerCase()} in the database.
          </p>
        </div>
        <Link href={`/admin/${entityKey}/new`}>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add {config.singular}
          </Button>
        </Link>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                {config.listFields.map((f) => {
                  const field = config.fields.find((fd) => fd.key === f)
                  return (
                    <th key={f} className="px-4 py-3 font-medium">
                      {field?.listLabel || field?.label || f}
                    </th>
                  )
                })}
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={config.listFields.length + 1}
                    className="px-4 py-12 text-center text-muted-foreground text-sm"
                  >
                    No {config.title.toLowerCase()} yet.{" "}
                    <Link href={`/admin/${entityKey}/new`} className="text-primary underline">
                      Add the first one
                    </Link>
                    .
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/30">
                    {config.listFields.map((f) => (
                      <td key={f} className="px-4 py-3 text-sm text-foreground">
                        {f === "is_published" || f === "is_featured" ? (
                          row[f] ? (
                            <span className="inline-flex items-center gap-1 text-xs text-green-600">
                              <Eye className="h-3 w-3" />
                              {f === "is_featured" ? "Featured" : "Published"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                              <EyeOff className="h-3 w-3" />
                              {f === "is_featured" ? "Not featured" : "Draft"}
                            </span>
                          )
                        ) : (
                          fmt(row[f])
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/${entityKey}/${row.id}`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <DeleteButton
                          table={config.table}
                          id={row.id}
                          name={String(row[config.nameField] || config.singular)}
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

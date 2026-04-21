"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Save, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ImageUpload } from "@/components/admin/image-upload"
import { MultiImageUpload } from "@/components/admin/multi-image-upload"
import { RichTextEditor } from "@/components/admin/rich-text-editor"
import type { EntityConfig, FieldDef } from "@/lib/admin/entity-configs"

type Row = Record<string, unknown>

export function EntityForm({
  entityKey,
  config,
  row,
  mode,
}: {
  entityKey: string
  config: EntityConfig
  row: Row | null
  mode: "create" | "edit"
}) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [values, setValues] = useState<Row>(() => {
    const initial: Row = {}
    for (const f of config.fields) {
      if (row && f.key in row) {
        initial[f.key] = row[f.key] ?? defaultFor(f)
      } else {
        initial[f.key] = defaultFor(f)
      }
    }
    return initial
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  function setValue(k: string, v: unknown) {
    setValues((prev) => ({ ...prev, [k]: v }))
  }

  async function save() {
    const next: Row = {}
    const errs: Record<string, string> = {}
    for (const f of config.fields) {
      const v = values[f.key]
      try {
        next[f.key] = coerceOut(f, v)
      } catch (e) {
        errs[f.key] = e instanceof Error ? e.message : String(e)
      }
      if (f.required && (next[f.key] === null || next[f.key] === "")) {
        errs[f.key] = "Required"
      }
    }
    if (Object.keys(errs).length) {
      setErrors(errs)
      toast.error("Fix the highlighted fields")
      return
    }
    setErrors({})
    setSaving(true)
    try {
      const supabase = createClient()
      if (mode === "edit" && row?.id) {
        const { error } = await supabase.from(config.table).update(next).eq("id", row.id)
        if (error) throw error
        toast.success(`${config.singular} saved`)
        router.refresh()
      } else {
        const { data, error } = await supabase
          .from(config.table)
          .insert(next)
          .select("id")
          .single()
        if (error) throw error
        toast.success(`${config.singular} created`)
        router.push(`/admin/${entityKey}/${data.id}`)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed"
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/admin/${entityKey}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-serif text-foreground">
              {mode === "create" ? `New ${config.singular}` : `Edit ${config.singular}`}
            </h1>
            {row?.[config.nameField] ? (
              <p className="text-muted-foreground text-sm">
                {String(row[config.nameField])}
              </p>
            ) : null}
          </div>
        </div>
        <Button onClick={save} disabled={saving} className="gap-2">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {mode === "create" ? "Create" : "Save changes"}
            </>
          )}
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        {config.fields.map((f) => (
          <FieldRow
            key={f.key}
            field={f}
            value={values[f.key]}
            error={errors[f.key]}
            onChange={(v) => setValue(f.key, v)}
          />
        ))}
      </div>
    </div>
  )
}

function FieldRow({
  field,
  value,
  error,
  onChange,
}: {
  field: FieldDef
  value: unknown
  error?: string
  onChange: (v: unknown) => void
}) {
  const input = renderInput(field, value, onChange)
  return (
    <div>
      <label className="text-sm font-medium text-foreground block mb-1">
        {field.label}
        {field.required ? <span className="text-destructive"> *</span> : null}
      </label>
      {input}
      {field.hint ? <p className="text-xs text-muted-foreground mt-1">{field.hint}</p> : null}
      {error ? <p className="text-xs text-destructive mt-1">{error}</p> : null}
    </div>
  )
}

function renderInput(
  field: FieldDef,
  value: unknown,
  onChange: (v: unknown) => void,
): React.ReactNode {
  const str = (v: unknown): string => (v == null ? "" : String(v))

  switch (field.type) {
    case "text":
    case "url":
      return (
        <Input
          type={field.type === "url" ? "url" : "text"}
          value={str(value)}
          onChange={(e) => onChange(e.target.value)}
        />
      )
    case "number":
      return (
        <Input
          type="number"
          value={str(value)}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        />
      )
    case "date":
      return (
        <Input
          type="date"
          value={str(value).slice(0, 10)}
          onChange={(e) => onChange(e.target.value || null)}
        />
      )
    case "textarea":
      return (
        <textarea
          value={str(value)}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm"
        />
      )
    case "rich_text":
      return <RichTextEditor value={str(value)} onChange={onChange} />

    case "checkbox":
      return (
        <label className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4"
          />
          Enabled
        </label>
      )
    case "image_url":
      return <ImageUpload value={str(value)} onChange={(v) => onChange(v)} />
    case "images": {
      const arr: string[] = Array.isArray(value)
        ? (value as string[])
        : typeof value === "string" && value.trim().startsWith("[")
          ? (() => {
              try {
                const parsed = JSON.parse(value)
                return Array.isArray(parsed) ? (parsed as string[]) : []
              } catch {
                return []
              }
            })()
          : []
      return <MultiImageUpload value={arr} onChange={(next) => onChange(next)} />
    }

    case "json":
      return (
        <textarea
          value={typeof value === "string" ? value : JSON.stringify(value ?? null, null, 2)}
          onChange={(e) => onChange(e.target.value)}
          rows={5}
          className="w-full px-3 py-2 rounded-md border border-border bg-background font-mono text-xs"
        />
      )
    case "select":
      return (
        <select
          value={str(value)}
          onChange={(e) => onChange(e.target.value || null)}
          className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm"
        >
          <option value="">—</option>
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )
  }
}

function defaultFor(f: FieldDef): unknown {
  switch (f.type) {
    case "checkbox":
      return f.key === "is_published" ? true : false
    case "number":
      return null
    case "json":
      return null
    case "images":
      return []
    default:
      return ""
  }
}

function coerceOut(f: FieldDef, v: unknown): unknown {
  switch (f.type) {
    case "images":
      if (Array.isArray(v)) return v.filter((x) => typeof x === "string" && x.trim())
      return []
    case "json":
      if (v === null || v === "" || v === undefined) return null
      if (typeof v === "string") {
        const trimmed = v.trim()
        if (!trimmed) return null
        try {
          return JSON.parse(trimmed)
        } catch (e) {
          throw new Error("Invalid JSON: " + (e instanceof Error ? e.message : String(e)))
        }
      }
      return v
    case "number":
      if (v === null || v === "" || v === undefined) return null
      return typeof v === "number" ? v : Number(v)
    case "checkbox":
      return Boolean(v)
    case "date":
      return v || null
    default: {
      if (v === "" || v === undefined) return null
      return v
    }
  }
}

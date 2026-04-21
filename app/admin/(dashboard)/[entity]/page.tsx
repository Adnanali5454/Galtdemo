import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getEntityConfig } from "@/lib/admin/entity-configs"
import { EntityTable } from "@/components/admin/entity-table"

type Props = { params: Promise<{ entity: string }> }

export default async function EntityListPage({ params }: Props) {
  const { entity } = await params
  const config = getEntityConfig(entity)
  if (!config) notFound()

  const supabase = await createClient()
  let query = supabase.from(config.table).select("*")
  if (config.orderBy) {
    query = query.order(config.orderBy.column, { ascending: config.orderBy.ascending ?? true })
  }
  const { data } = await query

  return <EntityTable entityKey={entity} config={config} rows={data || []} />
}

export async function generateMetadata({ params }: Props) {
  const { entity } = await params
  const config = getEntityConfig(entity)
  return { title: config ? config.title : "Not found" }
}

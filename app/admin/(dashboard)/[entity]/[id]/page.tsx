import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getEntityConfig } from "@/lib/admin/entity-configs"
import { EntityForm } from "@/components/admin/entity-form"

type Props = { params: Promise<{ entity: string; id: string }> }

export default async function EntityEditPage({ params }: Props) {
  const { entity, id } = await params
  const config = getEntityConfig(entity)
  if (!config) notFound()

  const supabase = await createClient()
  const { data } = await supabase.from(config.table).select("*").eq("id", id).maybeSingle()
  if (!data) notFound()

  return <EntityForm entityKey={entity} config={config} row={data} mode="edit" />
}

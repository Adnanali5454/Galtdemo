import { notFound } from "next/navigation"
import { getEntityConfig } from "@/lib/admin/entity-configs"
import { EntityForm } from "@/components/admin/entity-form"

type Props = { params: Promise<{ entity: string }> }

export default async function EntityCreatePage({ params }: Props) {
  const { entity } = await params
  const config = getEntityConfig(entity)
  if (!config) notFound()
  return <EntityForm entityKey={entity} config={config} row={null} mode="create" />
}

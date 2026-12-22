import { CmsStudio } from "@/components/crm/cms/CmsStudio";
import { getCmsWorkspace } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export default async function CrmCmsPage() {
  const workspace = await getCmsWorkspace();
  return <CmsStudio initial={workspace} />;
}

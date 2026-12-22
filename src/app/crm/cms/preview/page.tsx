import { CmsPreviewClient } from "@/components/cms/CmsPreviewClient";
import { getDraftCms } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export default async function CrmCmsPreviewPage() {
  const draft = await getDraftCms();
  return <CmsPreviewClient initial={draft} />;
}

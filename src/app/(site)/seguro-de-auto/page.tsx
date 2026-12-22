import type { Metadata } from "next";
import { ProductSeoLanding } from "@/components/ProductSeoLanding";
import { getPublishedCms } from "@/lib/cms/store";
import { productLandings } from "@/lib/product-landings";
import { pageMetadata } from "@/lib/seo";

const landing = productLandings.auto;

export const metadata: Metadata = pageMetadata({
  title: landing.title,
  description: landing.description,
  path: landing.path,
  keywords: landing.keywords,
});

export default async function SeguroDeAutoPage() {
  const cms = await getPublishedCms();
  return (
    <ProductSeoLanding
      landing={landing}
      cmsOverride={cms.pages.productos.auto}
      legalNote={{
        text: cms.pages.legal.pasLegalNote,
        ssnUrl: cms.pages.legal.ssnUrl,
        ssnLabel: cms.pages.legal.ssnLabel,
      }}
    />
  );
}

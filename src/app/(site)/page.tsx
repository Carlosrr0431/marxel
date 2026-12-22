import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { LandingView } from "@/components/cms/LandingView";
import { getPublishedCms } from "@/lib/cms/store";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedCms();
  const base = pageMetadata({
    title: cms.seo.homeTitle,
    description: cms.seo.homeDescription,
    path: "/",
    absoluteTitle: true,
    keywords: cms.seo.homeKeywords,
  });
  const ogImages = cms.seo.ogImageUrl ? [{ url: cms.seo.ogImageUrl }] : undefined;
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      title: cms.seo.shareTitle || cms.seo.homeTitle,
      description: cms.seo.shareDescription || cms.seo.homeDescription,
      siteName: cms.site.name,
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      ...base.twitter,
      title: cms.seo.shareTitle || cms.seo.homeTitle,
      description: cms.seo.shareDescription || cms.seo.homeDescription,
      ...(ogImages ? { images: [cms.seo.ogImageUrl] } : {}),
    },
  };
}

export default async function HomePage() {
  const cms = await getPublishedCms();

  return (
    <>
      <JsonLd
        data={pageJsonLd({
          path: "/",
          title: cms.seo.homeTitle,
          description: cms.seo.homeDescription,
          crumbs: [{ name: "Inicio", path: "/" }],
          faqs: cms.faqs.home,
          service: { name: "Empresa de seguros en Salta", serviceType: "Insurance agency" },
        })}
      />
      <LandingView cms={cms} />
    </>
  );
}

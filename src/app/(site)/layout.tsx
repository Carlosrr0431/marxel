import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieNotice } from "@/components/CookieNotice";
import { SiteVisit } from "@/components/SiteVisit";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { JsonLd } from "@/components/JsonLd";
import { AnnouncementBar } from "@/components/cms/AnnouncementBar";
import { buildThemeCss } from "@/lib/cms/schema";
import { getPublishedCms } from "@/lib/cms/store";
import { jsonLdGraph, organizationNode, personNode, websiteNode } from "@/lib/seo";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cms = await getPublishedCms();

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: buildThemeCss(cms.theme) }} />
      <JsonLd data={jsonLdGraph([organizationNode(), personNode(), websiteNode()])} />
      <AnnouncementBar bar={cms.site.announcementBar} />
      <Header
        cmsHeader={cms.header}
        cmsCompanias={cms.companias.items.filter((c) => c.enabled && c.logo)}
        cmsSeguros={cms.seguros.items.filter((s) => s.enabled)}
        logoSrc={cms.site.logoDarkUrl}
        brandName={cms.site.lockup}
      />
      <main className="flex-1">{children}</main>
      <Footer
        cmsFooter={cms.footer}
        cmsSite={cms.site}
        logoSrc={cms.site.logoDarkUrl}
      />
      <SiteVisit />
      <CookieNotice
        copy={{
          kicker: cms.footer.cookieKicker,
          title: cms.footer.cookieTitle,
          text: cms.footer.cookieText,
          acceptLabel: cms.footer.cookieAcceptLabel,
          laterLabel: cms.footer.cookieLaterLabel,
        }}
      />
      <WhatsAppButton
        phone={cms.site.whatsapp}
        message={cms.site.whatsappMessage}
        label={cms.site.whatsappFabLabel}
      />
    </>
  );
}

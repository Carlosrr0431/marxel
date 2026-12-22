import { PageHeader } from "@/components/crm/ui";
import { WhatsappAgentToggle } from "@/components/crm/WhatsappAgentToggle";
import { WhatsappLinkPanel } from "@/components/crm/WhatsappLinkPanel";
import Link from "next/link";

import { getMarxenLinePhone } from "@/lib/whatsmeow/config";

export default function WhatsappCrmPage() {
  const linePhone = getMarxenLinePhone().replace(/^549/, "") || "3875724473";
  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Canal"
        title="WhatsApp"
        description={`Activá o pausá el agente, generá un QR para vincular el ${linePhone} y controlá si la línea está conectada.`}
      />
      <Link href="/crm/chats" className="crm-btn crm-btn-primary inline-flex">
        Abrir historial de chats
      </Link>
      <WhatsappAgentToggle />
      <WhatsappLinkPanel />
    </div>
  );
}

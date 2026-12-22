import Link from "next/link";
import { site } from "@/lib/content";

export function WhatsAppButton({
  phone,
  message,
  label = "WhatsApp",
}: {
  phone?: string;
  message?: string;
  label?: string;
}) {
  const digits = (phone || site.whatsapp).replace(/\D/g, "") || site.whatsapp;
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    message || "Hola MARXEN, quiero asesoramiento."
  )}`;

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      className="wa-fab safe-bottom group fixed z-50 inline-flex flex-col items-end gap-1"
    >
      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#128C4A] shadow-sm">
        {label}
      </span>
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(37,211,102,0.38)] transition group-hover:scale-[1.03] sm:h-14 sm:w-14">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M20.5 3.5A11 11 0 0 0 2.4 17.1L1.5 22l5-1.3A11 11 0 0 0 12 23a11 11 0 0 0 8.5-19.5ZM12 21a9 9 0 0 1-4.6-1.3l-.3-.2-3 .8.8-2.9-.2-.3A9 9 0 1 1 12 21Zm5-6.6c-.3-.1-1.6-.8-1.8-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.4 7.4 0 0 1-2.2-1.4 8.2 8.2 0 0 1-1.5-1.9c-.2-.3 0-.4.1-.6l.4-.5c.1-.2.1-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4s-1 1-1 2.4 1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 1.8.8 2.3.7 3.1.6.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.1-1.3s-.3-.2-.6-.3Z" />
        </svg>
      </span>
    </Link>
  );
}

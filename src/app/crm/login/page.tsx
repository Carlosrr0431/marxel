import Link from "next/link";
import { loginCrm } from "@/lib/crm/actions";
import { Logo } from "@/components/Logo";
import { PasswordInput } from "@/components/crm/PasswordInput";

export default async function CrmLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const hasError = params.error === "1";
  const hasConfigError = params.error === "config";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#4a3091_0%,_#1a1038_45%,_#120c24_100%)]" />
      <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-sky/30 blur-3xl" />
      <div className="absolute -right-10 bottom-10 h-80 w-80 rounded-full bg-navy/40 blur-3xl" />

      <form
        action={loginCrm}
        className="relative w-full max-w-md rounded-[1.75rem] border border-white/15 bg-white/95 p-8 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur"
      >
        <Logo href={null} size="lg" />
        <p className="mt-2 text-xs font-bold uppercase tracking-[0.28em] text-sky">
          CRM Studio
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Accedé al panel de leads, afiliados y seguimientos.
        </p>

        {hasError ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            Correo o contraseña incorrectos. Probá de nuevo.
          </p>
        ) : hasConfigError ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            El acceso al CRM no está configurado en el servidor.
          </p>
        ) : null}

        <div className="mt-6">
          <label htmlFor="crm-email" className="mb-1.5 block text-sm font-medium text-ink">
            Correo electrónico
          </label>
          <input
            id="crm-email"
            type="email"
            name="email"
            placeholder="correo@marxen.com.ar"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="crm-input"
          />
        </div>

        <div className="mt-4">
          <label htmlFor="crm-password" className="mb-1.5 block text-sm font-medium text-ink">
            Contraseña
          </label>
          <PasswordInput
            id="crm-password"
            name="password"
            required
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className="btn btn-primary mt-5 w-full py-3.5">
          Entrar al CRM
        </button>

        <Link
          href="/"
          className="mt-5 block text-center text-sm text-muted transition hover:text-navy"
        >
          ← Volver al sitio
        </Link>
      </form>
    </div>
  );
}

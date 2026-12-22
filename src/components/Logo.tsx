import Link from "next/link";

type LogoProps = {
  href?: string | null;
  showSalud?: boolean;
  className?: string;
  light?: boolean;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  srcOverride?: string;
  altOverride?: string;
};

const LOGO_W = 694;
const LOGO_H = 166;

const widths = {
  xs: 128,
  sm: 168,
  md: 196,
  lg: 236,
  xl: 300,
} as const;

export function Logo({
  href = "/",
  className = "",
  light = false,
  size = "md",
  srcOverride,
  altOverride,
}: LogoProps) {
  const width = widths[size];
  const height = Math.round((width * LOGO_H) / LOGO_W);
  const src = srcOverride || (light ? "/brand/marxel-lockup-light.svg" : "/brand/marxel-lockup.svg");
  const alt = altOverride || "marxen Protección Integral";
  const mark = (
    <img
      src={src}
      alt={alt}
      width={LOGO_W}
      height={LOGO_H}
      className={`brand-lockup ${className}`.trim()}
      style={{ width, height, maxHeight: height }}
    />
  );

  if (href === null || href === "") return mark;

  return (
    <Link
      href={href}
      className="inline-flex min-w-0 max-w-[70%] items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky/40 focus-visible:ring-offset-2"
      aria-label={alt}
    >
      {mark}
    </Link>
  );
}

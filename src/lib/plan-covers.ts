export const COVER_ROWS = [
  { key: "rc", label: "Responsabilidad civil" },
  { key: "remolque", label: "Remolque" },
  { key: "roboTotal", label: "Robo total" },
  { key: "roboParcial", label: "Robo parcial" },
  { key: "incendioTotal", label: "Incendio total" },
  { key: "incendioParcial", label: "Incendio parcial" },
  { key: "danoTotal", label: "Daño total" },
  { key: "danoParcial", label: "Daño parcial" },
  { key: "granizo", label: "Granizo" },
  { key: "cristales", label: "Cristales" },
  { key: "cerraduras", label: "Cerraduras" },
] as const;

export type CoverKey = (typeof COVER_ROWS)[number]["key"];
export type CoverMap = Record<CoverKey, string>;

const DETECTORS: { key: CoverKey; pattern: RegExp }[] = [
  { key: "rc", pattern: /responsabilidad civil/i },
  { key: "remolque", pattern: /remolque/i },
  { key: "roboParcial", pattern: /robo parcial/i },
  { key: "roboTotal", pattern: /robo total/i },
  { key: "incendioParcial", pattern: /incendio parcial/i },
  { key: "incendioTotal", pattern: /incendio total/i },
  { key: "danoParcial", pattern: /da[nñ]o parcial/i },
  { key: "danoTotal", pattern: /da[nñ]o total/i },
  { key: "granizo", pattern: /granizo/i },
  { key: "cristales", pattern: /cristales/i },
  { key: "cerraduras", pattern: /cerraduras/i },
];

function emptyCovers(): CoverMap {
  return Object.fromEntries(COVER_ROWS.map((row) => [row.key, "no"])) as CoverMap;
}

function noteAfter(text: string, index: number, length: number) {
  const rest = text.slice(index + length, index + length + 72);
  if (/sin l[ií]mites?/i.test(rest.slice(0, 28))) return "Sin límite";
  const capped = rest.match(/l[ií]mite\s*[^.)]{0,28}/i);
  if (capped && (capped.index ?? 99) < 40) return capped[0].replace(/\s+/g, " ").replace(/[.,]$/, "").trim();
  return "si";
}

export function parseSmgCovers(text: string): CoverMap | null {
  const source = text.replace(/\s+/g, " ").trim();
  if (!source) return null;
  const covers = emptyCovers();
  for (const detector of DETECTORS) {
    const match = detector.pattern.exec(source);
    if (!match) continue;
    covers[detector.key] = noteAfter(source, match.index, match[0].length);
  }
  return covers;
}

const SC_ORDER = ["CPLUS", "C", "CM", "C1", "C4", "B", "B1", "B3", "A", "BASIC", "D"];

const SC_TITLES: Record<string, string> = {
  A: "A · Responsabilidad civil",
  B: "B · Robo total",
  B1: "B1 · Robo total",
  B3: "B3 · Robo e incendio total",
  BASIC: "Básica · Responsabilidad civil",
  C: "C · Daño total, incendio y robo",
  C1: "C1 · Incendio y robo",
  C4: "C4 · Incendio y robo",
  CM: "CM · Terceros completo",
  CPLUS: "C+ · Daño total, incendio y robo",
  D: "D · Todo riesgo",
};

export function scProductKey(code: string) {
  const raw = String(code || "")
    .toUpperCase()
    .replace(/^CA7_/, "")
    .replace(/[^A-Z0-9+]/g, "");
  if (raw === "CPLUS" || raw === "C+") return "CPLUS";
  if (raw === "CM" || raw === "C1" || raw === "C4" || raw === "B1" || raw === "B3" || raw === "BASIC") return raw;
  if (raw === "A" || raw === "B" || raw === "C" || raw === "D") return raw;
  return raw;
}

export function scPlanTitle(code: string) {
  const key = scProductKey(code);
  return SC_TITLES[key] || key || "San Cristóbal";
}

export function scPlanRank(code: string) {
  const rank = SC_ORDER.indexOf(scProductKey(code));
  return rank === -1 ? SC_ORDER.length : rank;
}

export function scCovers(code: string): CoverMap {
  const key = scProductKey(code);
  const base = emptyCovers();
  const rc: CoverMap = { ...base, rc: "si" };
  const roboTotal: CoverMap = { ...rc, roboTotal: "si" };
  const incendioRobo: CoverMap = {
    ...roboTotal,
    roboParcial: "si",
    incendioTotal: "si",
    incendioParcial: "si",
    remolque: "si",
  };
  const conDanio: CoverMap = { ...incendioRobo, danoTotal: "si" };
  const completo: CoverMap = {
    ...conDanio,
    granizo: "si",
    cristales: "si",
    cerraduras: "si",
  };
  if (key === "A" || key === "BASIC") return rc;
  if (key === "B" || key === "B1") return roboTotal;
  if (key === "B3") return { ...roboTotal, incendioTotal: "si" };
  if (key === "C1" || key === "C4") return incendioRobo;
  if (key === "C" || key === "CPLUS") return conDanio;
  if (key === "CM") return completo;
  if (key === "D") return { ...completo, danoParcial: "Con franquicia" };
  return rc;
}

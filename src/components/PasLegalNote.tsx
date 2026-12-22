export function PasLegalNote({
  text,
  ssnUrl = "https://www.argentina.gob.ar/ssn",
  ssnLabel = "argentina.gob.ar/ssn",
}: {
  text?: string;
  ssnUrl?: string;
  ssnLabel?: string;
} = {}) {
  return (
    <p className="text-xs leading-relaxed text-muted">
      {text ||
        "MARXEN Protección Integral es productor asesor de seguros en Salta Capital. No es compañía aseguradora ni prepaga. Los seguros de auto, moto y hogar se cotizan con San Cristóbal Seguros (matrícula SSN 0192). Reclamos no resueltos ante la aseguradora: Superintendencia de Seguros de la Nación, 0800-666-8400,"}{" "}
      <a
        href={ssnUrl}
        className="underline-offset-2 hover:underline"
        target="_blank"
        rel="noopener noreferrer"
      >
        {ssnLabel}
      </a>
      .
    </p>
  );
}

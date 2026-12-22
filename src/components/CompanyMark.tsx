export type CompanyMarkItem = {
  slug: string;
  name: string;
  logo: string;
};

export function CompanyMark({
  company,
  className = "",
}: {
  company: CompanyMarkItem;
  className?: string;
}) {
  return (
    <span className={`company-mark ${className}`}>
      <img src={company.logo} alt={company.name} />
    </span>
  );
}

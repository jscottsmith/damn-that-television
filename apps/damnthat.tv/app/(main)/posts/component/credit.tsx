import Link from 'next/link';

export function creditLabel(role: string, company: string): string {
  if (role && company) {
    return `${role} at ${company}`;
  }

  return role || company;
}

export default function Credit({
  role,
  company,
  companyHref,
  className,
}: {
  role: string;
  company: string;
  companyHref?: string;
  className?: string;
}) {
  const label = creditLabel(role, company);

  if (!label) {
    return null;
  }

  return (
    <p
      className={className}
      {...(company ? { 'data-company': company } : {})}
      {...(role ? { 'data-role': role } : {})}
    >
      {role}
      {role && company ? ' at ' : null}
      {company && companyHref ? (
        <Link href={companyHref} className="underline underline-offset-4">
          {company}
        </Link>
      ) : (
        company
      )}
    </p>
  );
}

import Link from "next/link";

type FormLinkProps = { href: string; children: string };

export function FormLink({ href, children }: FormLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
    >
      {children}
    </Link>
  );
}

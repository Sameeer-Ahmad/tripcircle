import Link from "next/link";
import type { ReactNode } from "react";

type HeaderLinkProps = { href: string; children: ReactNode };

export function HeaderLink({ href, children }: HeaderLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
    >
      {children}
    </Link>
  );
}

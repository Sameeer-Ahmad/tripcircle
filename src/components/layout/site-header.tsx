import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SiteHeaderProps = {
  href: "/" | "/trips";
  isWide?: boolean;
  isOnPhoto?: boolean;
  children?: ReactNode;
};

export function SiteHeader({
  href,
  isWide,
  isOnPhoto,
  children,
}: SiteHeaderProps) {
  return (
    <header
      className={cn(
        "mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6",
        isWide && "max-w-none",
        isOnPhoto && "absolute inset-x-0 top-0 z-10 text-white",
      )}
    >
      <Link href={href} className="flex min-h-11 items-center gap-2">
        <Image src="/logo-light.svg" alt="" width={46} height={36} priority />
        <span className="font-heading text-2xl font-bold">TripCircle</span>
      </Link>
      {children}
    </header>
  );
}

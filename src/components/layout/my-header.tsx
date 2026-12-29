import { HeaderLink } from "@/components/layout/header-link";
import { SiteHeader } from "@/components/layout/site-header";

export function MyHeader() {
  return (
    <SiteHeader href="/trips">
      <nav aria-label="Pages" className="flex gap-5">
        <HeaderLink href="/explore">Explore</HeaderLink>
        <HeaderLink href="/profile">Profile</HeaderLink>
      </nav>
    </SiteHeader>
  );
}

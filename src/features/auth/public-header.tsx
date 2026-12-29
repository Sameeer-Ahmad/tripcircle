import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { findUserId } from "@/features/auth/session";

type PublicHeaderProps = { children?: ReactNode };

export function PublicHeader(props: PublicHeaderProps) {
  return (
    <Suspense
      fallback={
        <div inert>
          <SiteHeader href="/" {...props} />
        </div>
      }
    >
      <HeaderForMe {...props} />
    </Suspense>
  );
}

async function HeaderForMe(props: PublicHeaderProps) {
  const userId = await findUserId();
  return <SiteHeader href={userId ? "/trips" : "/"} {...props} />;
}

import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { getButtonClass } from "@/components/ui/button";
import { PublicHeader } from "@/features/auth/public-header";
import { cn } from "@/lib/cn";

export default function NotFoundPage() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-7xl px-4 pt-4 pb-20 sm:px-6">
        <PageHeader
          title="We couldn't find this page"
          description="It may have been deleted, or you're not in this trip."
        />
        <Link href="/trips" className={cn(getButtonClass("dark"), "mt-8")}>
          Go to My trips
        </Link>
      </main>
    </>
  );
}

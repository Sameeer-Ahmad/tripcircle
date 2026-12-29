import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { PackingList } from "@/features/packing/packing-list";
import { getPackingItems } from "@/features/packing/packing-queries";

type PackingPageProps = PageProps<"/trips/[tripId]/packing">;

export default function PackingPage({ params }: PackingPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <Packing params={params} />
    </Suspense>
  );
}

async function Packing({ params }: Pick<PackingPageProps, "params">) {
  const { tripId } = await params;
  return <PackingList items={await getPackingItems(tripId)} />;
}

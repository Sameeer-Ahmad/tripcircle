import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { PollList } from "@/features/votes/poll-list";
import { getPolls } from "@/features/votes/poll-queries";

type VotesPageProps = PageProps<"/trips/[tripId]/votes">;

export default function VotesPage({ params }: VotesPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <Votes params={params} />
    </Suspense>
  );
}

async function Votes({ params }: Pick<VotesPageProps, "params">) {
  const { tripId } = await params;
  return <PollList polls={await getPolls(tripId)} />;
}

import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getFreeDays } from "@/features/free-days/free-day-queries";
import { FreeDays } from "@/features/free-days/free-days";
import { PollList } from "@/features/votes/poll-list";
import { getPolls } from "@/features/votes/poll-queries";
import { getToday, toDateInput } from "@/lib/dates";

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
  const [freeDays, polls] = await Promise.all([
    getFreeDays(tripId),
    getPolls(tripId),
  ]);

  return (
    <>
      <FreeDays savedDays={freeDays} today={toDateInput(getToday())} />
      <PollList polls={polls} />
    </>
  );
}

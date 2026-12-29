import { Lock } from "lucide-react";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingList } from "@/features/bookings/booking-list";
import { getBookings } from "@/features/bookings/booking-queries";

type BookingsPageProps = PageProps<"/trips/[tripId]/bookings">;

export default function BookingsPage({ params }: BookingsPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <Bookings params={params} />
    </Suspense>
  );
}

async function Bookings({ params }: Pick<BookingsPageProps, "params">) {
  const { tripId } = await params;
  const bookings = await getBookings(tripId);
  if (bookings) return <BookingList bookings={bookings} />;

  return (
    <EmptyState
      icon={Lock}
      title="Bookings are private"
      description="Only the owner and helpers can see them."
    />
  );
}

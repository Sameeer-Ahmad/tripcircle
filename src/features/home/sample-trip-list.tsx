import { SectionIntro } from "@/features/home/section-intro";
import { SampleTripCards } from "@/features/public-trips/sample-trip-cards";

export function SampleTripList() {
  return (
    <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6">
      <SectionIntro title="No idea yet? Copy a ready trip">
        Open one of these examples and copy it. Then change the dates and the
        places as you like.
      </SectionIntro>
      <SampleTripCards />
    </section>
  );
}

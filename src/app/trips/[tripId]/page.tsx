import { DayCountButtons } from "@/features/plan/day-count-buttons";
import { DayFilter } from "@/features/plan/day-filter";
import { DayList } from "@/features/plan/day-list";

export default function TripPlanPage() {
  return (
    <>
      <DayFilter />
      <DayList />
      <DayCountButtons />
    </>
  );
}

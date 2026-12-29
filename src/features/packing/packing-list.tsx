"use client";

import { StubNumber } from "@/components/ui/stub-number";
import { Ticket } from "@/components/ui/ticket";
import { NewItemForm } from "@/features/packing/new-item-form";
import type { PackingItem } from "@/features/packing/packing-queries";
import { PackingRow } from "@/features/packing/packing-row";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { getPackingProgress, isPacked } from "@/lib/packing";
import { canEditTrip } from "@/lib/roles";

const stubColor = "#0b6e61";

export function PackingList({ items }: { items: PackingItem[] }) {
  const { friends, canEdit } = useTripPlan();

  const packers = friends.filter(({ role }) => canEditTrip(role));
  const packerIds = packers.map(({ id }) => id);
  const listedItems = items.map((item) => ({
    ...item,
    isReady: isPacked(item, packerIds),
  }));
  const readyCount = listedItems.filter(({ isReady }) => isReady).length;

  return (
    <div className="grid gap-5">
      <p className="text-lg">
        Write down what to bring and who brings it, then tick it off when it is
        in the bag.
      </p>
      <Ticket
        color={stubColor}
        stub={
          <StubNumber value={readyCount}>of {items.length} ready</StubNumber>
        }
      >
        <h2
          aria-live="polite"
          className="font-heading text-3xl leading-tight font-extrabold"
        >
          {getPackingProgress(readyCount, items.length)}
        </h2>
        {items.length > 0 && (
          <div className="bg-panel mt-4 h-4 overflow-hidden rounded-full">
            <div
              style={{ width: `${(readyCount / items.length) * 100}%` }}
              className="bg-sun h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
            />
          </div>
        )}
      </Ticket>
      <ul className="divide-line divide-y rounded-3xl bg-white py-1 pr-2 pl-5 empty:hidden">
        {listedItems.map((item) => (
          <PackingRow key={item.id} item={item} packers={packers} />
        ))}
      </ul>
      {canEdit && <NewItemForm />}
    </div>
  );
}

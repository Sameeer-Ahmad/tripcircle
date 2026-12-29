"use client";

import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import {
  maxItemLength,
  type PackingItemDetails,
} from "@/features/packing/packing-schema";
import { useTripPlan } from "@/hooks/use-trip-plan";

type PackingFieldsProps = {
  item: PackingItemDetails;
  onChange: (item: PackingItemDetails) => void;
};

export function PackingFields({ item, onChange }: PackingFieldsProps) {
  const { friends } = useTripPlan();
  const { text, broughtById } = item;
  const hasLeft = broughtById && !friends.some(({ id }) => id === broughtById);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        label="What to pack"
        placeholder="Warm jacket"
        autoComplete="off"
        maxLength={maxItemLength}
        value={text}
        onChange={(event) => onChange({ ...item, text: event.target.value })}
      />
      <SelectField
        label="Who brings it?"
        value={broughtById ?? ""}
        onChange={(event) =>
          onChange({ ...item, broughtById: event.target.value || null })
        }
      >
        {hasLeft && (
          <option value={broughtById}>Not in the trip any more</option>
        )}
        <option value="">Everyone</option>
        {friends.map(({ id, name, isMe }) => (
          <option key={id} value={id}>
            {isMe ? "Me" : name}
          </option>
        ))}
      </SelectField>
    </div>
  );
}

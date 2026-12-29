"use client";

import { useRouter } from "next/navigation";
import type { SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { copyTrip } from "@/features/public-trips/copy-actions";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/cn";

export function CopyForm({ tripId }: { tripId: string }) {
  const router = useRouter();
  const showToast = useToast();
  const { isSaving, save } = useSave();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstDay = new FormData(event.currentTarget).get("firstDay");
    save(() => copyTrip(tripId, String(firstDay)), {
      onSaved: () => {
        showToast({ message: "Copied. This trip is yours now." });
        router.push("/trips");
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <label className="font-heading grid gap-4 text-3xl leading-none font-extrabold">
        When do you want to go?
        <input
          type="date"
          name="firstDay"
          className={cn(inputClass, "text-ink font-sans text-base font-normal")}
        />
      </label>
      <Button variant="light" type="submit" disabled={isSaving}>
        {isSaving ? "Copying..." : "Copy this trip"}
      </Button>
    </form>
  );
}

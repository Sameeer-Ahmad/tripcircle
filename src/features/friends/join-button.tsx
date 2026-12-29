"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { joinTrip } from "@/features/friends/invite-actions";
import { useSave } from "@/hooks/use-save";

type JoinButtonProps = { token: string; tripId: string };

export function JoinButton({ token, tripId }: JoinButtonProps) {
  const router = useRouter();
  const { isSaving, save } = useSave();

  function join() {
    save(() => joinTrip(token), {
      onSaved: () => router.push(`/trips/${tripId}`),
    });
  }

  return (
    <Button variant="light" disabled={isSaving} onClick={join}>
      {isSaving ? "Joining..." : "Join the trip"}
    </Button>
  );
}

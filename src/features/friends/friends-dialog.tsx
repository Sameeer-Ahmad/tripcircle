"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { leaveTrip } from "@/features/friends/friend-actions";
import { FriendRow } from "@/features/friends/friend-row";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";

type FriendsDialogProps = { onInvite: () => void; onClose: () => void };

export function FriendsDialog({ onInvite, onClose }: FriendsDialogProps) {
  const router = useRouter();
  const { id, name, friends, isOwner } = useTripPlan();
  const { save } = useSave();
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <Dialog title="Who is in this trip" onClose={onClose}>
      <ul className="grid gap-1 overflow-y-auto px-6">
        {friends.map((friend) => (
          <FriendRow key={friend.id} friend={friend} />
        ))}
      </ul>
      <div className="grid px-6 py-5">
        {isOwner ? (
          <Button onClick={onInvite}>Invite a friend</Button>
        ) : (
          <Button variant="outline" onClick={() => setIsLeaving(true)}>
            Leave this trip
          </Button>
        )}
      </div>
      {isLeaving && (
        <ConfirmDialog
          title={`Leave ${name}?`}
          confirmLabel="Yes, leave"
          cancelLabel="Stay"
          onConfirm={() =>
            save(() => leaveTrip(id), { onSaved: () => router.push("/trips") })
          }
          onClose={() => setIsLeaving(false)}
        >
          You can only come back with an invite link.
        </ConfirmDialog>
      )}
    </Dialog>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FriendAvatars } from "@/features/friends/friend-avatars";
import { FriendsDialog } from "@/features/friends/friends-dialog";
import { InviteLink } from "@/features/friends/invite-link";
import { useTripPlan } from "@/hooks/use-trip-plan";

export function FriendsBar() {
  const { friends, isOwner, onlineIds } = useTripPlan();
  const [openDialog, setOpenDialog] = useState<"friends" | "invite">();
  const closeDialog = () => setOpenDialog(undefined);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => setOpenDialog("friends")}
        className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full px-2 font-semibold hover:bg-white/40"
      >
        <FriendAvatars friends={friends} onlineIds={onlineIds} />
        <span className="max-sm:sr-only">
          {friends.length === 1 ? "Only you" : `${friends.length} people`}
        </span>
      </button>
      {isOwner && (
        <Button
          variant="dark"
          className="max-sm:hidden"
          onClick={() => setOpenDialog("invite")}
        >
          Invite a friend
        </Button>
      )}
      {openDialog === "friends" && (
        <FriendsDialog
          onInvite={() => setOpenDialog("invite")}
          onClose={closeDialog}
        />
      )}
      {openDialog === "invite" && (
        <Dialog title="Invite a friend" onClose={closeDialog}>
          <InviteLink />
        </Dialog>
      )}
    </div>
  );
}

"use client";

import { Eye, Pencil, UserMinus } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Menu } from "@/components/ui/menu";
import { changeRole, removeFriend } from "@/features/friends/friend-actions";
import { Avatar } from "@/features/friends/friend-avatars";
import type { Friend } from "@/features/friends/friend-list";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { roleNames, type FriendRole } from "@/lib/roles";

export function FriendRow({ friend }: { friend: Friend }) {
  const { id, isOwner, onlineIds } = useTripPlan();
  const { save } = useSave();
  const showToast = useToast();
  const [isRemoving, setIsRemoving] = useState(false);
  const { name, role, isMe } = friend;
  const isOnline = onlineIds.includes(friend.id);

  function giveRole(newRole: FriendRole) {
    const message =
      newRole === "VIEWER"
        ? `${name} can only look now. Your old link for helpers stops working.`
        : `${name} can help plan now`;
    save(() => changeRole(id, friend.id, newRole), {
      onSaved: () => showToast({ message }),
    });
  }

  function handleRemove() {
    save(() => removeFriend(id, friend.id), {
      onSaved: () => showToast({ message: `${name} was removed` }),
    });
  }

  const roleChange =
    role === "HELPER"
      ? {
          label: "Only let them look",
          icon: Eye,
          onSelect: () => giveRole("VIEWER"),
        }
      : {
          label: "Let them help plan",
          icon: Pencil,
          onSelect: () => giveRole("HELPER"),
        };

  return (
    <li className="flex min-h-14 items-center gap-3">
      <Avatar friend={friend} isOnline={isOnline} />
      <span className="min-w-0 flex-1">
        <span className="block font-bold wrap-anywhere">
          {name} {isMe && "(you)"}
        </span>
        <span className="text-muted block text-sm">
          {roleNames[role]}
          {isOnline && ", here now"}
        </span>
      </span>
      {isOwner && !isMe && (
        <Menu
          label={`More for ${name}`}
          items={[
            roleChange,
            {
              label: "Remove from the trip",
              icon: UserMinus,
              onSelect: () => setIsRemoving(true),
            },
          ]}
        />
      )}
      {isRemoving && (
        <ConfirmDialog
          title={`Remove ${name}?`}
          confirmLabel="Yes, remove"
          onConfirm={handleRemove}
          onClose={() => setIsRemoving(false)}
        >
          They can&apos;t open this trip any more, and your old invite links
          stop working.
        </ConfirmDialog>
      )}
    </li>
  );
}

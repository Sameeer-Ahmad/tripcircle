"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useOptimistic, useState } from "react";
import { Menu } from "@/components/ui/menu";
import { FriendAvatars } from "@/features/friends/friend-avatars";
import type { Friend } from "@/features/friends/friend-list";
import { ItemDialog } from "@/features/packing/item-dialog";
import {
  deletePackingItem,
  tickPackingItem,
} from "@/features/packing/packing-actions";
import type { PackingItem } from "@/features/packing/packing-queries";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { cn } from "@/lib/cn";

type PackingRowProps = {
  item: PackingItem & { isReady: boolean };
  packers: Friend[];
};

export function PackingRow({ item, packers }: PackingRowProps) {
  const { id: tripId, friends, myId, canEdit } = useTripPlan();
  const { save } = useSave();
  const [isEditing, setIsEditing] = useState(false);

  const { id, text, broughtById, tickedIds, isReady } = item;
  const [isTicked, showTicked] = useOptimistic(
    canEdit ? tickedIds.includes(broughtById ?? myId) : isReady,
  );

  function handleTick() {
    save(() => {
      showTicked(!isTicked);
      return tickPackingItem(tripId, id, !isTicked);
    });
  }

  const bringer = friends.find((friend) => friend.id === broughtById);
  const readyPackers = packers.filter((packer) =>
    tickedIds.includes(packer.id),
  );

  function getBringer() {
    if (bringer) return bringer.isMe ? "You" : bringer.name;
    if (packers.length === 1) return "Everyone";
    return `Everyone, ${readyPackers.length} of ${packers.length} have it`;
  }

  return (
    <li className="flex items-center gap-2">
      <label
        className={cn(
          "flex min-h-16 min-w-0 flex-1 items-center gap-3.5 py-2.5",
          canEdit && "cursor-pointer",
        )}
      >
        <input
          type="checkbox"
          checked={isTicked}
          disabled={!canEdit}
          onChange={handleTick}
          className="accent-action size-6 shrink-0"
        />
        <span className="min-w-0">
          <span
            className={cn(
              "block text-lg leading-tight font-semibold wrap-anywhere",
              isTicked && "text-muted line-through",
            )}
          >
            {text}
          </span>
          <span className="text-muted block text-sm wrap-anywhere">
            {getBringer()}
          </span>
        </span>
        <span className="ml-auto">
          <FriendAvatars friends={bringer ? [bringer] : readyPackers} />
        </span>
      </label>
      {canEdit && (
        <Menu
          label={`More for ${text}`}
          items={[
            {
              label: "Change",
              icon: Pencil,
              onSelect: () => setIsEditing(true),
            },
            {
              label: "Delete",
              icon: Trash2,
              onSelect: () => save(() => deletePackingItem(tripId, id)),
            },
          ]}
        />
      )}
      {isEditing && (
        <ItemDialog item={item} onClose={() => setIsEditing(false)} />
      )}
    </li>
  );
}

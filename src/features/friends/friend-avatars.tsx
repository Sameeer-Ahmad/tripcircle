import type { Friend } from "@/features/friends/friend-list";
import { getInitial } from "@/lib/people";

const maxAvatars = 4;

type AvatarProps = { friend: Pick<Friend, "name" | "color"> };

export function Avatar({ friend }: AvatarProps) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: friend.color }}
      className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-white text-sm font-bold text-white uppercase"
    >
      {getInitial(friend.name)}
    </span>
  );
}

export function FriendAvatars({ friends }: { friends: Friend[] }) {
  return (
    <span className="flex -space-x-2">
      {friends.slice(0, maxAvatars).map((friend) => (
        <Avatar key={friend.id} friend={friend} />
      ))}
    </span>
  );
}

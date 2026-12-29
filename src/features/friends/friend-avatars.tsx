import type { Friend } from "@/features/friends/friend-list";
import { getInitial } from "@/lib/people";

const maxAvatars = 4;

type AvatarProps = {
  friend: Pick<Friend, "name" | "color">;
  isOnline?: boolean;
};

export function Avatar({ friend, isOnline }: AvatarProps) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: friend.color }}
      className="relative grid size-9 shrink-0 place-items-center rounded-full border-2 border-white text-sm font-bold text-white uppercase"
    >
      {getInitial(friend.name)}
      {isOnline && (
        <span className="bg-online absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white" />
      )}
    </span>
  );
}

type FriendAvatarsProps = { friends: Friend[]; onlineIds?: string[] };

export function FriendAvatars({ friends, onlineIds = [] }: FriendAvatarsProps) {
  return (
    <span className="flex -space-x-2">
      {friends.slice(0, maxAvatars).map((friend) => (
        <Avatar
          key={friend.id}
          friend={friend}
          isOnline={onlineIds.includes(friend.id)}
        />
      ))}
    </span>
  );
}

import { FriendAvatars } from "@/features/friends/friend-avatars";
import type { Friend } from "@/features/friends/friend-list";
import { joinNames } from "@/lib/people";

const maxNames = 3;

function getPeopleText(friends: Friend[]) {
  const others = friends.filter(({ isMe }) => !isMe).map(({ name }) => name);
  if (!others.length) return "Only you";
  if (others.length > maxNames) return `You and ${others.length} friends`;
  return joinNames(["You", ...others]);
}

export function TripPeople({ friends }: { friends: Friend[] }) {
  return (
    <p className="flex items-center gap-3 font-semibold">
      <FriendAvatars friends={friends} />
      <span className="min-w-0 wrap-anywhere">{getPeopleText(friends)}</span>
    </p>
  );
}

import type { Person, TripMember } from "@/generated/prisma/client";
import { getPersonColor } from "@/lib/people";

type Member = TripMember & { person: Person };

export function listFriends(members: Member[], myId?: string) {
  return members.map(({ person, role }, index) => ({
    id: person.id,
    name: person.name,
    color: getPersonColor(index),
    isMe: person.id === myId,
    role,
  }));
}

export type Friend = ReturnType<typeof listFriends>[number];

import type { Role } from "@/generated/prisma/enums";

export const roleNames: Record<Role, string> = {
  OWNER: "Owner",
  HELPER: "Helper",
  VIEWER: "Viewer",
};

export type FriendRole = Exclude<Role, "OWNER">;

export const friendRoles = {
  HELPER: {
    label: "Help plan",
    description: "Add and change places, and vote",
  },
  VIEWER: {
    label: "Only look",
    description: "See the plan, but not change it",
  },
} satisfies Record<FriendRole, { label: string; description: string }>;

export const friendRoleNames = Object.keys(friendRoles) as FriendRole[];

export function canEditTrip(role: Role) {
  return role !== "VIEWER";
}

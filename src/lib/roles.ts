import type { Role } from "@/generated/prisma/enums";

export function canEditTrip(role: Role) {
  return role !== "VIEWER";
}

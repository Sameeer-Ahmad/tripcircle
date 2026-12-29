import { HeaderLink } from "@/components/layout/header-link";
import { findUserId } from "@/features/auth/session";

export async function AccountLink() {
  const userId = await findUserId();
  if (userId) return <HeaderLink href="/trips">My trips</HeaderLink>;
  return <HeaderLink href="/login">Log in</HeaderLink>;
}

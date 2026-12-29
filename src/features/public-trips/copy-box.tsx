import { LoginChoice } from "@/features/auth/login-choice";
import { findUserId } from "@/features/auth/session";
import { CopyForm } from "@/features/public-trips/copy-form";

export async function CopyBox({ tripId }: { tripId: string }) {
  if (await findUserId()) return <CopyForm tripId={tripId} />;

  return (
    <LoginChoice
      reason="Create a free account to copy this trip and change it."
      nextPath={`/public/${tripId}`}
    />
  );
}

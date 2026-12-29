"use client";

import { Button } from "@/components/ui/button";
import { logOut } from "@/features/auth/sign-in";
import { useSave } from "@/hooks/use-save";
import { openFreshPage } from "@/lib/open-fresh-page";

export function LogOutButton() {
  const { isSaving, save } = useSave();

  return (
    <Button
      variant="outline"
      disabled={isSaving}
      onClick={() => save(logOut, { onSaved: () => openFreshPage("/") })}
    >
      {isSaving ? "Logging out..." : "Log out"}
    </Button>
  );
}

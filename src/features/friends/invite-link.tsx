"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { CopyLink } from "@/components/ui/copy-link";
import { replaceInvite } from "@/features/friends/invite-actions";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { friendRoleNames, friendRoles, type FriendRole } from "@/lib/roles";

export function InviteLink() {
  const { id, invites } = useTripPlan();
  const { isSaving, save } = useSave();
  const showToast = useToast();
  const [role, setRole] = useState<FriendRole>("HELPER");
  const invite = invites.find((invite) => invite.role === role);

  function makeNewLink() {
    save(() => replaceInvite(id, role), {
      onSaved: () =>
        showToast({ message: "New link made. The old one doesn't work now." }),
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 overflow-y-auto px-6 pt-2 pb-6">
      <fieldset className="grid gap-2.5">
        <legend className="mb-3">
          <span className="block font-semibold">What can your friend do?</span>
          <span className="text-muted block text-sm">
            You can change this later, or remove them from the trip.
          </span>
        </legend>
        {friendRoleNames.map((name) => (
          <label
            key={name}
            className="border-line has-checked:border-ink has-checked:bg-highlight has-focus-visible:outline-coral flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 has-focus-visible:outline-3"
          >
            <input
              type="radio"
              name="role"
              checked={role === name}
              onChange={() => setRole(name)}
              className="accent-ink size-5"
            />
            <span>
              <span className="block font-bold">{friendRoles[name].label}</span>
              <span className="text-muted block text-sm">
                {friendRoles[name].description}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      {invite && (
        <CopyLink path={`/join/${invite.token}`} label="Copy invite link" />
      )}
      <button
        type="button"
        disabled={isSaving}
        onClick={makeNewLink}
        className="hover:bg-panel mx-auto inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 font-semibold"
      >
        <RefreshCw className="size-4" aria-hidden />
        Make a new link and stop the old one
      </button>
    </div>
  );
}

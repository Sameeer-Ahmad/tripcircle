"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";
import { ShareDialog } from "@/features/public-trips/share-dialog";

export function ShareButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="absolute bottom-4 left-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold hover:bg-white/90"
      >
        <Share2 className="size-4" aria-hidden />
        Public page
      </button>
      {isOpen && <ShareDialog onClose={() => setIsOpen(false)} />}
    </>
  );
}

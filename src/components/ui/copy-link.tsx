"use client";

import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type CopyLinkProps = { path: string; label: string };

export function CopyLink({ path, label }: CopyLinkProps) {
  const showToast = useToast();
  const link = `${location.origin}${path}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      showToast({ message: "Link copied. Send it to your friend." });
    } catch {
      showToast({ message: "Copy the link by hand, please.", isError: true });
    }
  }

  return (
    <>
      <p className="bg-panel rounded-2xl p-3 text-sm break-all select-all">
        {link}
      </p>
      <Button onClick={copyLink}>
        <Link2 className="size-5" aria-hidden />
        {label}
      </Button>
    </>
  );
}

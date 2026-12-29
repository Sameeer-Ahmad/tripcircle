"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChangePasswordForm } from "@/features/profile/change-password-form";

export function ChangePasswordButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setIsOpen(true)}>
        Change password
      </Button>
      {isOpen && <ChangePasswordForm onClose={() => setIsOpen(false)} />}
    </>
  );
}

"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { TextField } from "@/components/ui/text-field";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "type">;

export function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <TextField
        type={isVisible ? "text" : "password"}
        className="pr-14"
        {...props}
      />
      <IconButton
        label={isVisible ? "Hide password" : "Show password"}
        icon={isVisible ? EyeOff : Eye}
        onClick={() => setIsVisible(!isVisible)}
        className="absolute top-8 right-1"
      />
    </div>
  );
}

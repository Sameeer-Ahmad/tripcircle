import type { ReactNode } from "react";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";

type PhotoStubProps = {
  src: string;
  sizes: string;
  priority?: boolean;
  className: string;
  children?: ReactNode;
};

export function PhotoStub({ className, children, ...photo }: PhotoStubProps) {
  return (
    <div className={cn("relative shrink-0", className)}>
      <Photo alt="" fill className="object-cover" {...photo} />
      {children}
    </div>
  );
}

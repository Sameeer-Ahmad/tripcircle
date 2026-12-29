import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Ticket } from "@/components/ui/ticket";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
};

const stubColor = "#d63a1e";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Ticket
      color={stubColor}
      stub={
        <Icon className="size-9 sm:size-14" strokeWidth={1.75} aria-hidden />
      }
    >
      <h2 className="font-heading text-3xl leading-tight font-extrabold">
        {title}
      </h2>
      <p className="text-muted mt-2 max-w-lg">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </Ticket>
  );
}

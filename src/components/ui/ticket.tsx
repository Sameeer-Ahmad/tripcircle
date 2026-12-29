import type { ReactNode } from "react";

type TicketProps = { color: string; stub: ReactNode; children: ReactNode };

export function Ticket({ color, stub, children }: TicketProps) {
  return (
    <div className="ticket-down sm:ticket flex flex-col rounded-3xl bg-white [--tear:4rem] sm:flex-row sm:[--tear:8rem]">
      <div
        style={{ backgroundColor: color }}
        className="flex h-16 shrink-0 items-center px-5 text-white sm:h-auto sm:w-32 sm:justify-center sm:px-2 sm:py-5"
      >
        <div className="flex items-center gap-3 sm:sticky sm:top-24 sm:bottom-5 sm:flex-col sm:gap-1 sm:text-center">
          {stub}
        </div>
      </div>
      <div className="border-sun min-w-0 flex-1 border-dashed p-4 max-sm:border-t-3 sm:border-l-3 sm:p-5">
        {children}
      </div>
    </div>
  );
}

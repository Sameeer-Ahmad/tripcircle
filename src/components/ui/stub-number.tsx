import type { ReactNode } from "react";

type StubNumberProps = { value: number; children: ReactNode };

export function StubNumber({ value, children }: StubNumberProps) {
  return (
    <p className="flex items-center gap-3 text-lg font-bold sm:flex-col sm:gap-1">
      <span className="font-heading text-5xl leading-none font-extrabold sm:text-7xl sm:leading-[0.9]">
        {value}
      </span>
      {children}
    </p>
  );
}

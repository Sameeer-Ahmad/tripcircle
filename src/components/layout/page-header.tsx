import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="max-w-4xl min-w-0">
        <h1 className="font-heading text-5xl leading-[0.95] font-extrabold wrap-anywhere sm:text-7xl lg:text-8xl">
          {title}
        </h1>
        <p className="mt-4 text-lg sm:text-xl">{description}</p>
      </div>
      {children}
    </header>
  );
}

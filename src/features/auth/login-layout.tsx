import { Suspense, type ReactNode } from "react";
import { PhotoStub } from "@/components/ui/photo-stub";
import { Skeleton } from "@/components/ui/skeleton";
import { PublicHeader } from "@/features/auth/public-header";

type LoginLayoutProps = {
  photo: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function LoginLayout({
  photo,
  title,
  description,
  children,
}: LoginLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main className="grid flex-1 place-items-center px-4 pt-2 pb-10 sm:px-6">
        <div className="ticket-down lg:ticket flex w-full max-w-md flex-col rounded-3xl bg-white [--tear:10rem] lg:max-w-5xl lg:flex-row lg:[--tear:28rem]">
          <PhotoStub
            src={photo}
            sizes="(min-width: 1024px) 1000px, 100vw"
            priority
            className="h-40 lg:h-auto lg:w-112"
          />
          <div className="border-sun min-w-0 flex-1 border-dashed p-6 max-lg:border-t-3 sm:p-8 lg:border-l-3 lg:p-12">
            <h1 className="font-heading text-4xl leading-none font-extrabold lg:text-5xl">
              {title}
            </h1>
            <p className="text-muted mt-3 mb-6">{description}</p>
            <Suspense fallback={<Skeleton className="h-80" />}>
              {children}
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}

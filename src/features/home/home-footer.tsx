import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { StartLink } from "@/features/auth/start-link";

export function HomeFooter() {
  return (
    <footer className="bg-ink border-sun relative isolate overflow-hidden border-t-3 border-dashed text-lg text-white">
      <Photo
        src="/photos/covers/road.jpg"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover object-[50%_35%]"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/30 via-55% to-transparent" />
      <div className="mx-auto flex min-h-[70dvh] max-w-7xl flex-col items-start justify-end gap-7 px-4 pt-24 pb-8 sm:px-6">
        <p className="font-heading max-w-4xl text-5xl leading-[0.95] font-extrabold md:text-7xl">
          Where is your circle going next?
        </p>
        <StartLink />
        <Link
          href="/privacy"
          className="mt-6 inline-flex min-h-11 items-center underline underline-offset-4"
        >
          Privacy
        </Link>
      </div>
    </footer>
  );
}

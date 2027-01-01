import { Cookie, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { PhotoStub } from "@/components/ui/photo-stub";
import { cn } from "@/lib/cn";
import { getInitial, getPersonColor } from "@/lib/people";

const sampleNames = ["Asha", "Rahul", "Meera"];

export function SavedThings() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-6">
      <h2 className="font-heading max-w-xl text-4xl leading-none font-extrabold md:text-6xl">
        What we save
      </h2>
      <div className="mt-10 grid gap-5 md:grid-cols-12">
        <Card
          photo="/photos/covers/beach.jpg"
          title="Your trips"
          text="Dates, the days you are free, places, notes, votes, bookings and their papers, and packing lists."
          className="bg-white md:col-span-7"
        />
        <Card
          title="Your name and email"
          text="Your friends see only your name. We save your email to log you in, and never your real password, only a scrambled copy."
          className="bg-white md:col-span-5"
        >
          <span aria-hidden className="flex -space-x-4">
            {sampleNames.map((name, index) => (
              <span
                key={name}
                style={{ backgroundColor: getPersonColor(index) }}
                className="font-heading grid size-20 place-items-center rounded-full border-4 border-white text-3xl font-bold text-white"
              >
                {getInitial(name)}
              </span>
            ))}
          </span>
        </Card>
        <Card
          title="Your visit"
          text="One cookie keeps you logged in. We save the internet address and browser of each login, and count how many places you search for today."
          className="bg-action text-white md:col-span-5"
        >
          <Cookie className="size-20" strokeWidth={1.5} aria-hidden />
        </Card>
        <Card
          photo="/photos/covers/palace.jpg"
          title="Your photos"
          text="If your camera saved when and where, the photo goes on the trip's map. You can change the place."
          className="bg-white md:col-span-7"
        >
          <span className="bg-panel inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-base font-semibold">
            <MapPin className="text-action size-5" aria-hidden />
            Hawa Mahal, 24 January
          </span>
        </Card>
      </div>
    </section>
  );
}

type CardProps = {
  title: string;
  text: string;
  photo?: string;
  className: string;
  children?: ReactNode;
};

function Card({ title, text, photo, className, children }: CardProps) {
  return (
    <article
      className={cn(
        "flex min-h-96 flex-col overflow-hidden rounded-3xl",
        className,
      )}
    >
      {photo && (
        <PhotoStub
          src={photo}
          sizes="(min-width: 768px) 60vw, 100vw"
          className="h-60"
        />
      )}
      <div className="flex flex-1 flex-col justify-between gap-6 p-7">
        {children}
        <div className="mt-auto">
          <h3 className="font-heading text-3xl font-extrabold">{title}</h3>
          <p className="mt-2 max-w-lg">{text}</p>
        </div>
      </div>
    </article>
  );
}

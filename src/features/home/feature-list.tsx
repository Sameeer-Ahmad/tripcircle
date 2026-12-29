import Image from "next/image";
import { SectionIntro } from "@/features/home/section-intro";
import { cn } from "@/lib/cn";
import { getDayColor } from "@/lib/trip-days";

const features = [
  {
    title: "Plan every day on the map",
    text: "Search for a place and drag it into a day. You see the road between the stops, and how long the drive takes.",
    pictures: ["day", "map"],
    className: "md:col-span-2 lg:col-span-7",
  },
  {
    title: "Vote when you can't agree",
    text: "Ask a question and give some answers. Everyone who helps plan has one vote, and you all see the result.",
    pictures: ["votes"],
    className: "lg:col-span-5",
  },
  {
    title: "Keep the tickets together",
    text: "Hotel, train and entry papers in one list. Only the people who plan can open them.",
    pictures: ["bookings"],
    className: "lg:col-span-4",
  },
  {
    title: "Pack without forgetting",
    text: "Write down what to bring and who brings it, then tick it off.",
    pictures: ["packing"],
    className: "lg:col-span-4",
  },
  {
    title: "Share the photos",
    text: "Everyone who helps plan can add photos. In a trip with dates, each one finds its day if the camera saved it.",
    pictures: ["album"],
    className: "lg:col-span-4",
  },
];

export function FeatureList() {
  return (
    <section id="features" className="mx-auto w-full max-w-7xl px-4 sm:px-6">
      <SectionIntro title="What you can do with it">
        These are pictures of the real app. The trip and the people in it are
        made up.
      </SectionIntro>
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-12">
        {features.map(({ title, text, pictures, className }, index) => (
          <article
            key={title}
            style={{ backgroundColor: getDayColor(index + 1) }}
            className={cn(
              "flex flex-col justify-between gap-8 overflow-hidden rounded-3xl px-6 pt-7 text-white sm:px-7",
              className,
            )}
          >
            <div>
              <h3 className="font-heading text-3xl leading-tight font-extrabold">
                {title}
              </h3>
              <p className="mt-2 max-w-lg">{text}</p>
            </div>
            <div className="flex justify-center gap-5">
              {pictures.map((picture) => (
                <Image
                  key={picture}
                  src={`/app/${picture}.webp`}
                  alt=""
                  width={400}
                  height={653}
                  className={cn(
                    "h-104 w-full max-w-88 min-w-0 rounded-t-2xl object-cover object-top shadow-xl",
                    picture === "map" && "object-bottom",
                    picture === "day" && "hidden sm:block",
                  )}
                />
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

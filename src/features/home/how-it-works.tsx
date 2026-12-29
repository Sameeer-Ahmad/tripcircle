import { SectionIntro } from "@/features/home/section-intro";
import { getDayColor } from "@/lib/trip-days";

const steps = [
  {
    title: "Name your trip",
    text: "Create a free account, then give your trip a name and dates.",
  },
  {
    title: "Send friends the link",
    text: "You choose who helps plan and who only looks. You can change that later, or remove someone.",
  },
  {
    title: "Plan it together",
    text: "Add places to each day, vote and pack. Everyone sees each change straight away.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6"
    >
      <SectionIntro title="One place for the whole group trip">
        Who booked the hotel? Which beach, and when? In a group chat, the
        answers get lost. TripCircle keeps them together, so everyone looks at
        the same plan.
      </SectionIntro>
      <ol className="mt-14 grid md:grid-cols-3">
        {steps.map(({ title, text }, index) => (
          <li
            key={title}
            className="group relative pb-10 pl-18 md:pt-18 md:pr-10 md:pb-0 md:pl-0"
          >
            <span
              aria-hidden
              className="bg-ink absolute top-0 left-6 h-full w-0.5 group-last:hidden md:top-6 md:left-0 md:h-0.5 md:w-full"
            />
            <span
              aria-hidden
              style={{ backgroundColor: getDayColor(index + 1) }}
              className="font-heading absolute top-0 left-0 grid size-12 place-items-center rounded-full text-2xl font-extrabold text-white"
            >
              {index + 1}
            </span>
            <h3 className="font-heading pt-1.5 text-3xl leading-tight font-extrabold md:pt-0">
              {title}
            </h3>
            <p className="mt-2 max-w-sm text-pretty">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

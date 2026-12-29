import { SectionIntro } from "@/features/home/section-intro";
import { maxPeoplePerTrip, maxTripDays, maxTripsPerPerson } from "@/lib/trips";

const questions = [
  {
    question: "Does it cost anything?",
    answer: "No. TripCircle is free, and there are no ads.",
  },
  {
    question: "Do my friends need an account?",
    answer:
      "Yes, a free one. They open your link, create it with their email, and join your trip.",
  },
  {
    question: "Who can see my trip?",
    answer:
      "Only people with your invite link. Every trip starts private, and you choose if you want to show the plan to everyone.",
  },
  {
    question: "Can friends change everything?",
    answer:
      "You decide for each friend: they help plan, or they only look. You can change that or remove them at any time.",
  },
  {
    question: "Does it work on my phone?",
    answer: "Yes, in the browser. There is nothing to install.",
  },
  {
    question: "How big can a trip be?",
    answer: `Up to ${maxTripDays} days and ${maxPeoplePerTrip} people. You can have ${maxTripsPerPerson} trips of your own.`,
  },
];

export function Questions() {
  return (
    <section id="questions" className="mx-auto w-full max-w-7xl px-4 sm:px-6">
      <SectionIntro title="Good to know before you start" />
      <dl className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {questions.map(({ question, answer }) => (
          <div key={question} className="border-ink border-t-2 pt-4">
            <dt className="font-heading text-2xl leading-tight font-extrabold">
              {question}
            </dt>
            <dd className="mt-2">{answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

import { flightDays, flightLength } from "@/features/home/demo-data";

type FlightDaysProps = { time: number; onSelect: (dayIndex: number) => void };

export function FlightDays({ time, onSelect }: FlightDaysProps) {
  return (
    <ol className="grid min-w-0 flex-1 grid-cols-5 gap-2 sm:gap-4">
      {flightDays.map(({ title, drive, startsAt }, index) => {
        const endsAt = flightDays[index + 1]?.startsAt ?? flightLength;
        const progress = (time - startsAt) / (endsAt - startsAt);
        const isCurrent = progress >= 0 && progress < 1;

        return (
          <li key={title}>
            <button
              type="button"
              aria-current={isCurrent ? "step" : undefined}
              onClick={() => onSelect(index)}
              className="group block min-h-11 w-full cursor-pointer text-left"
            >
              <span className="block h-1.5 overflow-hidden rounded-full bg-white/30 group-hover:bg-white/50">
                <span
                  style={{ scale: `${Math.min(1, Math.max(0, progress))} 1` }}
                  className="bg-sun block h-full origin-left transition-[scale] duration-300 ease-linear"
                />
              </span>
              <span className="font-heading mt-2.5 block text-lg leading-tight font-extrabold whitespace-nowrap max-[359px]:text-sm sm:text-2xl">
                Day {index + 1}
              </span>
              <span className="hidden text-sm text-white/85 lg:block">
                {title}
              </span>
              <span className="hidden text-sm text-white/85 lg:block">
                {drive}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

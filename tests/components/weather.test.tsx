import { screen } from "@testing-library/react";
import { WeatherCredit } from "@/features/plan/weather-credit";
import { WeatherText } from "@/features/plan/weather-text";
import { renderInTrip } from "./render-in-trip";

const sunny = { sky: "sunny", low: 21, high: 31, isLastYear: false } as const;
const snow = { sky: "snow", low: -5, high: 2, isLastYear: true } as const;

function renderDays(weather: (typeof sunny | typeof snow | undefined)[]) {
  return renderInTrip(
    [1, 2, 3].map((dayNumber) => (
      <p key={dayNumber} data-testid={dayNumber}>
        <WeatherText dayNumber={dayNumber} />
      </p>
    )),
    { weather },
  );
}

test("shows each day its own weather", () => {
  renderDays([sunny, undefined, snow]);

  expect(screen.getByTestId("1")).toHaveTextContent(/^Sunny, 21° to 31°$/);
  expect(screen.getByTestId("2")).toBeEmptyDOMElement();
  expect(screen.getByTestId("3")).toHaveTextContent(
    /^Last year: snow, -5° to 2°$/,
  );
});

test("names the weather service only when there is weather", () => {
  const { unmount } = renderInTrip(<WeatherCredit />, { weather: [sunny] });
  expect(screen.getByRole("link")).toHaveAttribute(
    "href",
    "https://open-meteo.com/",
  );
  unmount();

  renderInTrip(<WeatherCredit />, { weather: [undefined, undefined] });
  expect(screen.queryByRole("link")).toBeNull();
});

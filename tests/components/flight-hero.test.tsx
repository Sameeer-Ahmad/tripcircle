import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FlightHero } from "@/features/home/flight-hero";

const video = window.HTMLMediaElement.prototype;
const wantsMotion = { matches: false } as MediaQueryList;

beforeEach(() => {
  window.matchMedia = jest.fn().mockReturnValue(wantsMotion);
  video.play = jest.fn().mockRejectedValue(new Error("No video"));
});

test("a day can be chosen before the video is loaded", async () => {
  const goTo = jest.spyOn(video, "currentTime", "set").mockImplementation();
  render(<FlightHero />);

  await userEvent.click(screen.getByRole("button", { name: /^Day 1/ }));
  expect(goTo).toHaveBeenLastCalledWith(4.6);
  await userEvent.click(screen.getByRole("button", { name: /^Day 5/ }));
  expect(goTo).toHaveBeenLastCalledWith(24);
});

test("the page stays usable if the video can't play", async () => {
  render(<FlightHero />);
  fireEvent.play(screen.getByLabelText(/^A flight over the road/));
  await userEvent.click(
    screen.getByRole("button", { name: "Play the flight" }),
  );

  expect(video.play).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("button", { name: "Play the flight" })).toBeVisible();
});

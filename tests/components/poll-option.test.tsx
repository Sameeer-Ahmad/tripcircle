import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { castVote } from "@/features/votes/poll-actions";
import { PollOption } from "@/features/votes/poll-option";
import { rahul, renderInTrip } from "./render-in-trip";

jest.mock("@/features/votes/poll-actions", () => ({ castVote: jest.fn() }));

const poll = {
  id: "poll-1",
  tripId: "trip-1",
  question: "Which beach?",
  isClosed: false,
  createdAt: new Date("2027-01-01"),
  options: [],
  votes: [],
};

const option = {
  id: "option-1",
  pollId: "poll-1",
  text: "Baga Beach",
  position: 0,
  voters: [rahul],
};

function getOption() {
  return screen.getByRole("button", { name: /Baga Beach/ });
}

beforeEach(() => {
  jest.mocked(castVote).mockReset().mockResolvedValue(undefined);
});

test("shows who voted and saves my vote", async () => {
  renderInTrip(<PollOption poll={poll} option={option} share={1} />);
  expect(getOption()).toHaveTextContent("1 vote: Rahul");

  await userEvent.click(getOption());

  expect(castVote).toHaveBeenCalledWith("trip-1", "poll-1", "option-1");
});

test("keeps the focus while the vote is saved", async () => {
  jest.mocked(castVote).mockReturnValue(new Promise(() => {}));
  renderInTrip(<PollOption poll={poll} option={option} share={1} />);

  await userEvent.click(getOption());

  expect(getOption()).toBeEnabled();
  expect(getOption()).toHaveFocus();
});

test("a viewer can't vote", async () => {
  renderInTrip(<PollOption poll={poll} option={option} share={1} />, {
    canEdit: false,
  });

  await userEvent.click(getOption());

  expect(getOption()).toBeDisabled();
  expect(castVote).not.toHaveBeenCalled();
});

test("nobody can vote after the vote is closed", () => {
  renderInTrip(
    <PollOption poll={{ ...poll, isClosed: true }} option={option} share={1} />,
  );

  expect(getOption()).toBeDisabled();
});

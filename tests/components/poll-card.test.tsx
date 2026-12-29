import { screen } from "@testing-library/react";
import { PollCard } from "@/features/votes/poll-card";
import { asha, rahul, renderInTrip } from "./render-in-trip";

jest.mock("@/features/votes/poll-actions", () => ({}));

const poll = {
  id: "poll-1",
  tripId: "trip-1",
  question: "Which beach?",
  isClosed: false,
  createdAt: new Date("2027-01-01"),
  options: [
    { id: "baga", pollId: "poll-1", text: "Baga", position: 0 },
    { id: "anjuna", pollId: "poll-1", text: "Anjuna", position: 1 },
  ],
  votes: [
    { pollId: "poll-1", userId: asha.id, optionId: "baga" },
    { pollId: "poll-1", userId: rahul.id, optionId: "anjuna" },
  ],
};

function getVoteCount() {
  return screen.getByText(/^votes?$/).parentElement;
}

test("counts the votes of everyone in the trip", () => {
  renderInTrip(<PollCard poll={poll} />);
  expect(getVoteCount()).toHaveTextContent("2");
  expect(screen.getByText("It's a tie: Baga and Anjuna.")).toBeVisible();
});

test("the vote of a friend who left doesn't count any more", () => {
  renderInTrip(<PollCard poll={poll} />, { friends: [asha] });
  expect(getVoteCount()).toHaveTextContent("1");
  expect(screen.getByText("Baga is in front.")).toBeVisible();
});

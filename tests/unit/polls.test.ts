import { getPollResult } from "@/lib/polls";

function countVotes(goa: number, manali: number) {
  return [
    { text: "Goa", voteCount: goa },
    { text: "Manali", voteCount: manali },
  ];
}

test("nobody has voted", () => {
  expect(getPollResult(countVotes(0, 0), false)).toBe("No votes yet.");
  expect(getPollResult(countVotes(0, 0), true)).toBe("Nobody voted.");
});

test("one answer has the most votes", () => {
  expect(getPollResult(countVotes(2, 1), false)).toBe("Goa is in front.");
  expect(getPollResult(countVotes(1, 2), true)).toBe("Manali won.");
});

test("two answers have the same number of votes", () => {
  expect(getPollResult(countVotes(1, 1), true)).toBe(
    "It's a tie: Goa and Manali.",
  );
});

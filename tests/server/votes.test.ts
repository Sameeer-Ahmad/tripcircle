import { changeRole } from "@/features/friends/friend-actions";
import { getMyTrips } from "@/features/trips/trip-queries";
import {
  castVote,
  closePoll,
  createPoll,
  deletePoll,
} from "@/features/votes/poll-actions";
import { getPolls } from "@/features/votes/poll-queries";
import { maxPollsPerTrip } from "@/features/votes/poll-schema";
import { db } from "@/lib/db";
import {
  addPeople,
  addTrip,
  logIn,
  people,
  readTrip,
  removePeople,
  removeTrips,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("@/features/auth/session");

const twoToSix = "Give 2 to 6 different answers.";

let trip: SampleTrip;
let poll: SampleTrip["polls"][number];

async function readVotes() {
  const votes = await db.vote.findMany({ where: { pollId: poll.id } });
  return votes.map(({ userId, optionId }) => ({ userId, optionId }));
}

async function readTodos() {
  const { otherTrips } = await getMyTrips();
  const votes = otherTrips[0].todos.find(({ path }) => path === "votes");
  return votes?.text;
}

beforeAll(addPeople);

beforeEach(async () => {
  logIn("owner");
  trip = await addTrip();
  poll = trip.polls[0];
});

afterEach(removeTrips);

afterAll(async () => {
  await removePeople();
  await db.$disconnect();
});

test("a new vote keeps its answers in order, without copies and gaps", async () => {
  const options = ["Hotel", " Camp ", "", "Hotel", "Zostel"];
  await createPoll(trip.id, { question: "Where do we stay?", options });

  const [newest] = await getPolls(trip.id);
  expect(newest.question).toBe("Where do we stay?");
  expect(newest.options.map(({ text }) => text)).toEqual([
    "Hotel",
    "Camp",
    "Zostel",
  ]);
});

test.each([
  ["", ["May", "June"], "Type your question."],
  ["When?", ["May", "May"], twoToSix],
  ["When?", ["1", "2", "3", "4", "5", "6", "7"], twoToSix],
  ["x".repeat(101), ["May", "June"], "Use a shorter question."],
  ["When?", ["May", "x".repeat(81)], "Use a shorter answer."],
])("refuses the question “%s” with %j", async (question, options, problem) => {
  expect(await createPoll(trip.id, { question, options })).toBe(problem);
  expect(await readTrip(trip.id)).toEqual(trip);
});

test("everyone has one vote and can change it", async () => {
  const [baga, anjuna] = poll.options;

  await Promise.all([
    castVote(trip.id, poll.id, baga.id),
    castVote(trip.id, poll.id, baga.id),
  ]);
  await castVote(trip.id, poll.id, anjuna.id);
  expect(await readVotes()).toEqual([
    { userId: people.owner, optionId: anjuna.id },
  ]);
});

test("nobody can vote after the vote is closed or deleted", async () => {
  const [baga] = poll.options;

  await closePoll(trip.id, poll.id);
  expect(await castVote(trip.id, poll.id, baga.id)).toBe(
    "This vote is already closed.",
  );
  await deletePoll(trip.id, poll.id);
  expect(await castVote(trip.id, poll.id, baga.id)).toBe(
    "This vote was already deleted.",
  );
});

test("an answer of another vote doesn't count", async () => {
  const otherTrip = await addTrip();
  const [strangeOption] = otherTrip.polls[0].options;

  await expect(castVote(trip.id, poll.id, strangeOption.id)).rejects.toThrow();
  expect(await readVotes()).toEqual([]);
});

test("a vote of another trip can't be used", async () => {
  const otherTrip = await addTrip();
  const [otherPoll] = otherTrip.polls;
  const isGone = "This vote was already deleted.";

  expect(await closePoll(trip.id, otherPoll.id)).toBe(isGone);
  expect(await deletePoll(trip.id, otherPoll.id)).toBe(isGone);
  expect(await readTrip(otherTrip.id)).toEqual(otherTrip);
});

test("a trip has room for 20 votes", async () => {
  await db.poll.createMany({
    data: Array.from({ length: maxPollsPerTrip - 1 }, () => ({
      tripId: trip.id,
      question: "Again?",
    })),
  });
  expect(
    await createPoll(trip.id, { question: "When?", options: ["May", "June"] }),
  ).toBe("A trip can have up to 20 votes.");
});

test("My trips reminds planners of open votes until they have voted", async () => {
  expect(await readTodos()).toBe("1 vote waiting for you");
  await castVote(trip.id, poll.id, poll.options[0].id);
  expect(await readTodos()).toBeUndefined();

  logIn("helper");
  expect(await readTodos()).toBe("1 vote waiting for you");
  logIn("owner");
  await changeRole(trip.id, people.helper, "VIEWER");
  logIn("helper");
  expect(await readTodos()).toBeUndefined();
});

test("a stranger sees no votes", async () => {
  logIn("stranger");
  expect(await getPolls(trip.id)).toEqual([]);
});

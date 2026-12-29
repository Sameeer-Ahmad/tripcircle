"use server";

import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { changeTrip, type Transaction } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";
import {
  maxPollsPerTrip,
  pollSchema,
  type PollDetails,
} from "@/features/votes/poll-schema";

const pollIsGone = "This vote was already deleted.";
const pollIsClosed = "This vote is already closed.";

const idSchema = z.uuid();

function findPoll(tx: Transaction, tripId: string, pollId: string) {
  return tx.poll.findFirst({ where: { id: idSchema.parse(pollId), tripId } });
}

export async function createPoll(tripId: string, details: PollDetails) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const poll = pollSchema.safeParse(details);
  if (!poll.success) return poll.error.issues[0].message;

  const { question, options } = poll.data;

  return changeTrip(tripId, async (tx) => {
    const pollCount = await tx.poll.count({ where: { tripId } });
    if (pollCount >= maxPollsPerTrip)
      return { problem: `A trip can have up to ${maxPollsPerTrip} votes.` };

    await tx.poll.create({
      data: {
        tripId,
        question,
        options: {
          create: options.map((text, position) => ({ text, position })),
        },
      },
    });
    return { news: `started a vote: ${question}` };
  });
}

export async function castVote(
  tripId: string,
  pollId: string,
  optionId: string,
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const userId = await getUserId();

  return changeTrip(tripId, async (tx) => {
    const poll = await findPoll(tx, tripId, pollId);
    if (!poll) return { problem: pollIsGone };
    if (poll.isClosed) return { problem: pollIsClosed };

    const option = await tx.pollOption.findFirstOrThrow({
      where: { id: idSchema.parse(optionId), pollId },
    });
    await tx.vote.upsert({
      where: { pollId_userId: { pollId, userId } },
      create: { pollId, userId, optionId: option.id },
      update: { optionId: option.id },
    });
    return { news: `voted for ${option.text}` };
  });
}

export async function closePoll(tripId: string, pollId: string) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, async (tx) => {
    const poll = await findPoll(tx, tripId, pollId);
    if (!poll) return { problem: pollIsGone };

    await tx.poll.update({ where: { id: pollId }, data: { isClosed: true } });
    return { news: `closed the vote: ${poll.question}` };
  });
}

export async function deletePoll(tripId: string, pollId: string) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, async (tx) => {
    const poll = await findPoll(tx, tripId, pollId);
    if (!poll) return { problem: pollIsGone };

    await tx.poll.delete({ where: { id: pollId } });
    return { news: `deleted the vote: ${poll.question}` };
  });
}

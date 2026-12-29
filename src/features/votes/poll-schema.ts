import { z } from "zod";

export const maxQuestionLength = 100;
export const maxOptionLength = 80;
export const minOptions = 2;
export const maxOptions = 6;
export const maxPollsPerTrip = 20;

export const pollSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Type your question.")
    .max(maxQuestionLength, "Use a shorter question."),
  options: z
    .array(z.string().trim().max(maxOptionLength, "Use a shorter answer."))
    .transform((options) => [...new Set(options.filter(Boolean))])
    .refine(
      ({ length }) => length >= minOptions && length <= maxOptions,
      `Give ${minOptions} to ${maxOptions} different answers.`,
    ),
});

export type PollDetails = z.input<typeof pollSchema>;

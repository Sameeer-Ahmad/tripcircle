import { bookingSchema } from "@/features/bookings/booking-schema";

const booking = {
  title: "Hotel",
  kind: "hotel",
  dayNumber: 0,
  note: "",
  link: "",
  paper: null,
};

test.each([
  ["booking.com/a", "https://booking.com/a"],
  ["http://example.com", "http://example.com"],
  ["", ""],
])("the link “%s” is saved as “%s”", (link, savedLink) => {
  expect(bookingSchema.parse({ ...booking, link }).link).toBe(savedLink);
});

test.each([
  [{ link: "javascript:alert(1)" }, "Check the link."],
  [{ link: "data:text/html,hi" }, "Check the link."],
  [{ title: " " }, "Say what you booked."],
  [{ title: "x".repeat(101) }, "Use a shorter name."],
  [{ note: "x".repeat(301) }, "Use a shorter note."],
])("refuses a booking with %j", (wrongPart, problem) => {
  const result = bookingSchema.safeParse({ ...booking, ...wrongPart });
  expect(result.error?.issues[0].message).toBe(problem);
});

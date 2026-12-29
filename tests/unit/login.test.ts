import { newAccountSchema } from "@/features/auth/login-schema";
import { addNextPath, getNextPath } from "@/features/auth/next-path";
import {
  getPasswordStrength,
  weakPassword,
} from "@/features/auth/password-strength";

function getProblem(email: string, password: string) {
  const result = newAccountSchema.safeParse({
    name: "Asha",
    email,
    password,
  });
  return result.error?.issues[0].message;
}

test("cleans the email address", () => {
  const details = {
    name: "Asha",
    email: " Asha@Example.com ",
    password: "goa trip 2027",
  };
  expect(newAccountSchema.parse(details).email).toBe("asha@example.com");
});

test.each([
  ["asha", "goa trip 2027", "Type a correct email address."],
  ["asha@example.com", "", "Type a password."],
  ["asha@example.com", "a".repeat(73), "Use a shorter password."],
  ["asha@example.com", "é1".repeat(25), "Use a shorter password."],
  ["asha@example.com", "12345678", weakPassword],
  ["asha@example.com", "goa trip 2027", undefined],
])("account for %s with password %s", (email, password, problem) => {
  expect(getProblem(email, password)).toBe(problem);
});

test.each([
  ["12345678", "Weak"],
  ["password1234", "Weak"],
  ["onlyletters", "Weak"],
  ["2027202720", "Weak"],
  ["goa2027", "Weak"],
  ["goatrip27", "Good"],
  ["goa trip 2027", "Strong"],
])("password %s is %s", (password, strength) => {
  expect(getPasswordStrength(password)).toBe(strength);
});

test.each(["/trips/abc-1", "/join/abc-1", "/public/abc-1"])(
  "goes on to %s",
  (path) => {
    expect(getNextPath(path)).toBe(path);
  },
);

test.each([
  "https://bad.example",
  "//bad.example",
  "/join/../profile",
  "/trips/a?next=//bad.example",
  undefined,
  ["/trips/a", "/trips/b"],
])("goes to My trips instead of %s", (path) => {
  expect(getNextPath(path)).toBe("/trips");
});

test("keeps the next page in the login link", () => {
  expect(addNextPath("/login", "/join/abc")).toBe("/login?next=/join/abc");
  expect(addNextPath("/login", "/trips")).toBe("/login");
});

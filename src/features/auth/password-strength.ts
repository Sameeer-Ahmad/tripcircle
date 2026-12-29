const minLength = 8;
const strongLength = 12;
const easyParts = /0?123\d*|abc\w?|qwerty|password|(.)\1\1+/gi;

export const passwordHint = `At least ${minLength} characters, with letters and numbers.`;

export const weakPassword = `Easy to guess. Use ${minLength} or more letters and numbers, and not 1234 or "password".`;

export function getPasswordStrength(password: string) {
  const { length } = password.replace(easyParts, "");
  const hasBoth = /[a-z]/i.test(password) && /\d/.test(password);

  if (length < minLength || !hasBoth) return "Weak";
  return length < strongLength ? "Good" : "Strong";
}

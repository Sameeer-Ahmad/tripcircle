const minLength = 8;
const strongLength = 12;

export const passwordHint = `At least ${minLength} characters, with letters and numbers.`;

export const weakPassword = `Use at least ${minLength} characters, with letters and numbers.`;

export function getPasswordStrength(password: string) {
  const hasBoth = /[a-z]/i.test(password) && /\d/.test(password);

  if (password.length < minLength || !hasBoth) return "Weak";
  return password.length < strongLength ? "Good" : "Strong";
}

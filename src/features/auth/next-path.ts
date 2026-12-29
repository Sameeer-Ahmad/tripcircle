const myTripsPath = "/trips";
const tripPath = /^\/(trips|join|public)\/[\w-]+$/;

export function getNextPath(next: unknown) {
  const isSafe = typeof next === "string" && tripPath.test(next);
  return isSafe ? next : myTripsPath;
}

export function addNextPath(path: "/login" | "/signup", nextPath: string) {
  return nextPath === myTripsPath ? path : `${path}?next=${nextPath}`;
}

const pathPattern = /^[\da-f-]{36}\/[\da-f-]{36}\.(pdf|jpg|png)$/;

export function createFilePath(tripId: string, ending: string) {
  return `${tripId}/${crypto.randomUUID()}.${ending}`;
}

export function isFileOfTrip(path: string, tripId: string) {
  return pathPattern.test(path) && path.startsWith(`${tripId}/`);
}

export type Point = [longitude: number, latitude: number];

export type Drive = { kilometres: number; minutes: number };

const earthRadiusInKm = 6371;
const maxGapInKm = 0.01;

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function getSteps(from: Point, to: Point) {
  const middleLatitude = toRadians((from[1] + to[1]) / 2);
  return {
    east:
      toRadians(to[0] - from[0]) * Math.cos(middleLatitude) * earthRadiusInKm,
    north: toRadians(to[1] - from[1]) * earthRadiusInKm,
  };
}

export function getDistanceInKm(from: Point, to: Point) {
  const { east, north } = getSteps(from, to);
  return Math.hypot(east, north);
}

function getDistanceToLine(point: Point, start: Point, end: Point) {
  const line = getSteps(start, end);
  const steps = getSteps(start, point);
  const squaredLength = line.east ** 2 + line.north ** 2 || 1;
  const share =
    (steps.east * line.east + steps.north * line.north) / squaredLength;
  const shareOnLine = Math.min(Math.max(share, 0), 1);

  return Math.hypot(
    steps.east - shareOnLine * line.east,
    steps.north - shareOnLine * line.north,
  );
}

export function simplifyLine(line: Point[]): Point[] {
  const start = line[0];
  const end = line[line.length - 1];
  const distances = line.map((point) => getDistanceToLine(point, start, end));
  const longest = distances.reduce((a, b) => Math.max(a, b), 0);
  if (longest <= maxGapInKm) return line.length > 1 ? [start, end] : line;

  const corner = distances.indexOf(longest);
  const firstPart = simplifyLine(line.slice(0, corner + 1));
  const secondPart = simplifyLine(line.slice(corner));
  return [...firstPart, ...secondPart.slice(1)];
}

export function addUpDrives(drives: (Drive | null)[]) {
  const found = drives.filter((drive) => drive !== null);
  return {
    kilometres: found.reduce((sum, { kilometres }) => sum + kilometres, 0),
    minutes: found.reduce((sum, { minutes }) => sum + minutes, 0),
    isComplete: found.length === drives.length,
  };
}

export function formatDistance(kilometres: number) {
  return `${Math.round(kilometres)} km`;
}

export function formatDriveTime(minutes: number) {
  const allMinutes = Math.round(minutes);
  const hours = Math.floor(allMinutes / 60);
  const restMinutes = allMinutes % 60;
  if (hours === 0) return `${restMinutes} min`;
  if (restMinutes === 0) return `${hours} h`;
  return `${hours} h ${restMinutes} min`;
}

export function formatDrive({ kilometres, minutes }: Drive) {
  return `${formatDistance(kilometres)}, ${formatDriveTime(minutes)}`;
}

export function formatDriveTotal(drives: (Drive | null)[]) {
  const total = addUpDrives(drives);
  return total.isComplete
    ? formatDrive(total)
    : `at least ${formatDrive(total)}`;
}

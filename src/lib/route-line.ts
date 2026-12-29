export type Point = [longitude: number, latitude: number];

export type Drive = { kilometres: number; minutes: number };

const earthRadiusInKm = 6371;
const maxPoints = 20000;

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

export function getDistanceInKm(from: Point, to: Point) {
  const middleLatitude = toRadians((from[1] + to[1]) / 2);
  const east = toRadians(to[0] - from[0]) * Math.cos(middleLatitude);
  const north = toRadians(to[1] - from[1]);
  return Math.hypot(east, north) * earthRadiusInKm;
}

export function simplifyLine(line: Point[], lengthInKm: number) {
  const smallestGapInKm = lengthInKm / maxPoints;
  const lastPoint = line[line.length - 1];
  const kept: Point[] = [];

  for (const point of line) {
    const previous = kept[kept.length - 1];
    const isFarEnough =
      !previous || getDistanceInKm(previous, point) >= smallestGapInKm;
    if (isFarEnough || point === lastPoint) kept.push(point);
  }

  return kept;
}

export function addUpDrives(drives: Drive[]): Drive {
  return {
    kilometres: drives.reduce((sum, { kilometres }) => sum + kilometres, 0),
    minutes: drives.reduce((sum, { minutes }) => sum + minutes, 0),
  };
}

export function formatDrive({ kilometres, minutes }: Drive) {
  return `${kilometres} km, ${formatDriveTime(minutes)}`;
}

export function formatDriveTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  if (hours === 0) return `${restMinutes} min`;
  if (restMinutes === 0) return `${hours} h`;
  return `${hours} h ${restMinutes} min`;
}

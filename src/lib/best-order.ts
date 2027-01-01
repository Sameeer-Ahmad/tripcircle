export type DriveTimes = number[][];

function addUpTimes(order: number[], times: DriveTimes) {
  return order
    .slice(1)
    .reduce((sum, stop, index) => sum + times[order[index]][stop], 0);
}

export function findBestOrder(staysInPlace: boolean[], times: DriveTimes) {
  const currentOrder = staysInPlace.map((_, stop) => stop);
  let bestOrder = currentOrder;
  let bestTime = addUpTimes(currentOrder, times);

  function getNextStops(order: number[]) {
    const position = order.length;
    if (staysInPlace[position]) return [position];

    const timesFromHere = times[order[position - 1]];
    return currentOrder
      .filter((stop) => !staysInPlace[stop] && !order.includes(stop))
      .toSorted((a, b) => timesFromHere[a] - timesFromHere[b]);
  }

  function tryRoute(order: number[], time: number) {
    if (time >= bestTime) return;
    if (order.length === staysInPlace.length) {
      bestOrder = order;
      bestTime = time;
      return;
    }
    const here = order[order.length - 1];
    for (const stop of getNextStops(order))
      tryRoute([...order, stop], time + times[here][stop]);
  }

  tryRoute([0], 0);
  return bestOrder;
}

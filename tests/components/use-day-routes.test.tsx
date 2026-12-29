import { act, renderHook } from "@testing-library/react";
import type { DayRoute } from "@/features/plan/plan-queries";
import { useDayRoutes } from "@/hooks/use-day-routes";

const oldRoutes: DayRoute[] = [{ dayNumber: 1, stops: [], road: null }];
const newRoutes: DayRoute[] = [{ dayNumber: 2, stops: [], road: null }];

test("keeps the old roads until the new ones are there", async () => {
  const slow = Promise.withResolvers<DayRoute[]>();
  const { result, rerender } = renderHook(useDayRoutes, {
    initialProps: Promise.resolve(oldRoutes),
  });
  await act(async () => {});
  expect(result.current).toBe(oldRoutes);

  rerender(slow.promise);
  expect(result.current).toBe(oldRoutes);
  await act(async () => slow.resolve(newRoutes));
  expect(result.current).toBe(newRoutes);
});

test("a slow old answer never replaces a newer one", async () => {
  const slow = Promise.withResolvers<DayRoute[]>();
  const { result, rerender } = renderHook(useDayRoutes, {
    initialProps: slow.promise,
  });
  rerender(Promise.resolve(newRoutes));
  await act(async () => slow.resolve(oldRoutes));
  expect(result.current).toBe(newRoutes);
});

test("the plan stays when the roads can't be loaded", async () => {
  const { result } = renderHook(useDayRoutes, {
    initialProps: Promise.reject(new Error("No connection")),
  });
  await act(async () => {});
  expect(result.current).toBeUndefined();
});

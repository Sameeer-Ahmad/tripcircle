import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { useLiveTrip } from "@/hooks/use-live-trip";
import { ToastContext } from "@/hooks/use-toast";
import type { TripNews } from "@/lib/live";
import { createClient } from "@/lib/supabase/browser";

const mockRefresh = jest.fn();
const mockRouter = { refresh: mockRefresh };
const showToast = jest.fn();

jest.mock("next/navigation", () => ({ useRouter: () => mockRouter }));
jest.mock("@/lib/supabase/browser", () => ({ createClient: jest.fn() }));

const channel = {
  on: jest.fn(),
  subscribe: jest.fn(),
  track: jest.fn(),
  presenceState: jest.fn(),
};
const supabase = {
  channel: () => channel,
  removeChannel: jest.fn(),
  realtime: { setAuth: async () => {} },
};

function App({ children }: { children: ReactNode }) {
  return <ToastContext value={showToast}>{children}</ToastContext>;
}

async function openTrip() {
  const hook = renderHook(() => useLiveTrip("trip-1", "asha"), {
    wrapper: App,
  });
  await act(async () => {});
  return hook;
}

function setStatus(status: string, message?: string) {
  const [handleStatus] = channel.subscribe.mock.lastCall!;
  act(() => handleStatus(status, message && new Error(message)));
}

function sendNews(payload: TripNews) {
  const [, , handleNews] = channel.on.mock.calls[0];
  act(() => handleNews({ payload }));
}

beforeEach(() => {
  jest.clearAllMocks();
  channel.on.mockReturnValue(channel);
  jest.mocked(createClient).mockReturnValue(supabase as never);
});

test("a new connection gets the newest plan and says that I'm here", async () => {
  await openTrip();
  setStatus("SUBSCRIBED");

  expect(mockRefresh).toHaveBeenCalledTimes(1);
  expect(channel.track).toHaveBeenCalledTimes(1);
});

test("the page looks again when the trip is gone or I was removed", async () => {
  await openTrip();
  setStatus("CHANNEL_ERROR", "Unauthorized: You do not have permissions");

  expect(mockRefresh).toHaveBeenCalledTimes(1);
  expect(channel.track).not.toHaveBeenCalled();
});

test("a lost connection keeps the plan, but nobody is here now", async () => {
  const { result } = await openTrip();
  const [, , showWhoIsHere] = channel.on.mock.calls[1];
  channel.presenceState.mockReturnValue({ asha: [], rahul: [] });
  act(() => showWhoIsHere());
  expect(result.current).toEqual(["asha", "rahul"]);

  setStatus("CHANNEL_ERROR", "socket closed: 1006");
  setStatus("TIMED_OUT");
  expect(result.current).toEqual([]);
  expect(mockRefresh).not.toHaveBeenCalled();
});

test("only news of friends shows a message", async () => {
  await openTrip();
  sendNews({ userId: "asha", text: "Asha added a day" });
  expect(showToast).not.toHaveBeenCalled();

  sendNews({ userId: "rahul", text: "Rahul added a day" });
  expect(showToast).toHaveBeenCalledWith({ message: "Rahul added a day" });
  expect(mockRefresh).toHaveBeenCalledTimes(2);
});

test("a page that was closed at once never connects", async () => {
  renderHook(() => useLiveTrip("trip-1", "asha"), { wrapper: App }).unmount();
  await act(async () => {});

  expect(channel.subscribe).not.toHaveBeenCalled();
  expect(supabase.removeChannel).toHaveBeenCalledWith(channel);
});

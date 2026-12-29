/** @jest-environment node */
import { createServerClient } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

jest.mock("@supabase/ssr", () => ({ createServerClient: jest.fn() }));

const home = "http://localhost:3200";
const email = "asha@example.com";

type OpenOptions = { email?: string; headers?: Record<string, string> };

async function open(path: string, { email, headers: sent }: OpenOptions = {}) {
  const getUser = async () => ({ data: { user: email ? { email } : null } });
  const client = { auth: { getUser } } as unknown;
  jest
    .mocked(createServerClient)
    .mockReturnValue(client as ReturnType<typeof createServerClient>);

  const { headers } = await proxy(
    new NextRequest(home + path, { headers: sent }),
  );
  return {
    goesTo: headers.get("location")?.replace(home, ""),
    keep: headers.get("cache-control"),
    passesOn: headers.get("x-middleware-override-headers")?.split(","),
  };
}

test.each([
  ["/trips", "/login"],
  ["/trips/abc-1", "/login?next=/trips/abc-1"],
])("without a login, %s leads to %s", async (path, goesTo) => {
  expect((await open(path)).goesTo).toBe(goesTo);
});

test.each([
  ["/login", "/trips"],
  ["/signup?next=/trips/abc-1", "/trips/abc-1"],
  ["/login?next=https://bad.example", "/trips"],
])("with a login, %s leads to %s", async (path, goesTo) => {
  expect((await open(path, { email })).goesTo).toBe(goesTo);
});

test("lets people with a login open their trips", async () => {
  const { goesTo } = await open("/trips", { email });
  expect(goesTo).toBeUndefined();
});

test("an invite link opens with and without a login", async () => {
  expect((await open("/join/abc-1")).goesTo).toBeUndefined();
  expect((await open("/join/abc-1", { email })).goesTo).toBeUndefined();
});

test("the browser never keeps a redirect", async () => {
  expect((await open("/trips")).keep).toBe("no-store");
  expect((await open("/login", { email })).keep).toBe("no-store");
});

test("a click after the login has ended reaches the server without a login", async () => {
  const headers = { "next-action": "abc", cookie: "login=old" };
  const { goesTo, passesOn } = await open("/trips", { headers });

  expect(goesTo).toBeUndefined();
  expect(passesOn).toContain("next-action");
  expect(passesOn).not.toContain("cookie");
});

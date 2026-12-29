/** @jest-environment node */
import { createServerClient } from "@supabase/ssr";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

jest.mock("@supabase/ssr", () => ({ createServerClient: jest.fn() }));

const home = "http://localhost:3200";

async function open(path: string, email?: string) {
  const getUser = async () => ({ data: { user: email ? { email } : null } });
  const client = { auth: { getUser } } as unknown;
  jest
    .mocked(createServerClient)
    .mockReturnValue(client as ReturnType<typeof createServerClient>);

  const { headers } = await proxy(new NextRequest(home + path));
  return {
    goesTo: headers.get("location")?.replace(home, ""),
    keep: headers.get("cache-control"),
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
  expect((await open(path, "asha@example.com")).goesTo).toBe(goesTo);
});

test("lets people with a login open their trips", async () => {
  const { goesTo } = await open("/trips", "asha@example.com");
  expect(goesTo).toBeUndefined();
});

test("the browser never keeps a redirect", async () => {
  expect((await open("/trips")).keep).toBe("no-store");
  expect((await open("/login", "asha@example.com")).keep).toBe("no-store");
});

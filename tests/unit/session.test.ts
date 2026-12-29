import { redirect } from "next/navigation";
import { findUserId, getMe } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

jest.mock("next/cache", () => ({ io: jest.fn() }));
jest.mock("next/navigation", () => ({
  redirect: jest.fn(() => {
    throw new Error("sent to another page");
  }),
}));
jest.mock("@/lib/supabase/server", () => ({ createClient: jest.fn() }));

function openWith(claims?: object) {
  const getClaims = async () => ({ data: claims && { claims } });
  const client = { auth: { getClaims } } as unknown;
  jest
    .mocked(createClient)
    .mockResolvedValue(client as Awaited<ReturnType<typeof createClient>>);
}

test("knows who is logged in", async () => {
  const email = "asha@example.com";
  openWith({ sub: "asha", email, user_metadata: { name: "Asha" } });
  expect(await getMe()).toEqual({ id: "asha", email, name: "Asha" });
});

test.each([undefined, { sub: "guest", email: "", is_anonymous: true }])(
  "sends somebody without an account to the login page",
  async (claims) => {
    openWith(claims);
    expect(await findUserId()).toBeUndefined();
    await expect(getMe()).rejects.toThrow("sent to another page");
    expect(redirect).toHaveBeenCalledWith("/login");
  },
);

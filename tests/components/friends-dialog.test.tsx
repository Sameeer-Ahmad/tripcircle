import { screen } from "@testing-library/react";
import { FriendsBar } from "@/features/friends/friends-bar";
import { FriendsDialog } from "@/features/friends/friends-dialog";
import { asha, rahul, renderInTrip } from "./render-in-trip";

jest.mock("next/navigation", () => ({ useRouter: jest.fn() }));
jest.mock("@/features/friends/friend-actions", () => ({}));
jest.mock("@/features/friends/invite-actions", () => ({}));

const dialog = <FriendsDialog onInvite={jest.fn()} onClose={jest.fn()} />;
const moreForRahul = { name: "More for Rahul" };

test("the owner can invite friends and change their role", () => {
  renderInTrip(dialog);

  expect(screen.getByRole("button", moreForRahul)).toBeVisible();
  expect(screen.queryByRole("button", { name: "More for Asha" })).toBeNull();
  expect(screen.getByRole("button", { name: "Invite a friend" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Leave this trip" })).toBeNull();
});

test("a friend can only leave", () => {
  const friends = [
    { ...asha, isMe: false },
    { ...rahul, isMe: true },
  ];
  renderInTrip(dialog, { isOwner: false, friends });

  expect(screen.queryByRole("button", { name: /^More for/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Invite a friend" })).toBeNull();
  expect(screen.getByRole("button", { name: "Leave this trip" })).toBeVisible();
});

test("only the owner sees the invite button above the plan", () => {
  const invite = { name: "Invite a friend" };
  const { unmount } = renderInTrip(<FriendsBar />);
  expect(screen.getByRole("button", invite)).toBeInTheDocument();
  unmount();

  renderInTrip(<FriendsBar />, { isOwner: false });
  expect(screen.queryByRole("button", invite)).toBeNull();
});

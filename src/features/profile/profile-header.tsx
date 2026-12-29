import { Suspense } from "react";
import { LogOutButton } from "@/features/auth/log-out-button";
import { getProfile } from "@/features/profile/profile-queries";
import { getInitial } from "@/lib/people";

export function ProfileHeader() {
  return (
    <header className="ticket-down sm:ticket flex flex-col rounded-3xl bg-white [--tear:8rem] sm:min-h-64 sm:flex-row sm:[--tear:14rem]">
      <Suspense fallback={<div className="h-64" />}>
        <MyDetails />
      </Suspense>
    </header>
  );
}

async function MyDetails() {
  const { name, email } = await getProfile();

  return (
    <>
      <div
        aria-hidden
        className="bg-action font-heading grid h-32 shrink-0 place-items-center text-8xl leading-none font-extrabold text-white uppercase sm:h-auto sm:w-56 sm:text-9xl"
      >
        {getInitial(name)}
      </div>
      <div className="border-sun flex min-w-0 flex-1 flex-col items-start justify-center gap-6 border-dashed p-6 max-sm:border-t-3 sm:border-l-3 sm:p-10">
        <div className="min-w-0">
          <h1 className="font-heading text-4xl leading-none font-extrabold wrap-anywhere md:text-6xl">
            {name}
          </h1>
          <p className="mt-3 text-lg wrap-anywhere">{email}</p>
        </div>
        <LogOutButton />
      </div>
    </>
  );
}

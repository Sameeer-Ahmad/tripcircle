import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { MyHeader } from "@/components/layout/my-header";
import { getButtonClass } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChangePasswordButton } from "@/features/profile/change-password-button";
import { DeleteAccountButton } from "@/features/profile/delete-account-button";
import { ProfileForm } from "@/features/profile/profile-form";
import { ProfileHeader } from "@/features/profile/profile-header";
import { getProfile } from "@/features/profile/profile-queries";

export const metadata: Metadata = { title: "Profile | TripCircle" };

export default function ProfilePage() {
  return (
    <>
      <MyHeader />
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 pt-4 pb-20 sm:px-6">
        <ProfileHeader />
        <div className="divide-line divide-y rounded-3xl bg-white">
          <Setting
            title="How friends see you"
            text="Your friends see this name in every trip."
          >
            <Suspense fallback={<Skeleton className="h-20 w-full" />}>
              <MyName />
            </Suspense>
          </Setting>
          <Setting
            title="Password"
            text="After a change, your other devices are logged out."
          >
            <ChangePasswordButton />
          </Setting>
          <Setting
            title="Your data"
            text="See what we keep and who can see it."
          >
            <Link href="/privacy" className={getButtonClass("outline")}>
              Open the privacy page
            </Link>
          </Setting>
          <Setting
            title="Delete my account"
            text="This deletes your login, your name, your own trips, and your photos, bookings and answers in your friends' trips."
          >
            <DeleteAccountButton />
          </Setting>
        </div>
      </main>
    </>
  );
}

type SettingProps = { title: string; text: string; children: ReactNode };

function Setting({ title, text, children }: SettingProps) {
  return (
    <section className="grid items-center gap-x-16 gap-y-5 p-6 md:grid-cols-2 md:p-8">
      <div>
        <h2 className="font-heading text-2xl font-extrabold">{title}</h2>
        <p className="text-muted mt-2">{text}</p>
      </div>
      <div className="flex md:justify-end">{children}</div>
    </section>
  );
}

async function MyName() {
  const { name } = await getProfile();
  return <ProfileForm savedName={name} />;
}

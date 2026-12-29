import type { Metadata } from "next";
import { FormLink } from "@/features/auth/form-link";
import { LoginLayout } from "@/features/auth/login-layout";
import { NewPasswordForm } from "@/features/auth/new-password-form";

export const metadata: Metadata = {
  title: "New password | TripCircle",
  robots: { index: false },
};

type NewPasswordPageProps = PageProps<"/new-password">;

export default function NewPasswordPage({
  searchParams,
}: NewPasswordPageProps) {
  return (
    <LoginLayout
      photo="/photos/covers/road.jpg"
      title="New password"
      description="Choose a new password for your account."
    >
      <NewPasswordCard searchParams={searchParams} />
    </LoginLayout>
  );
}

async function NewPasswordCard({
  searchParams,
}: Pick<NewPasswordPageProps, "searchParams">) {
  const { token } = await searchParams;

  return (
    <div className="grid gap-5">
      <NewPasswordForm linkToken={String(token ?? "")} />
      <FormLink href="/forgot-password">Send me a new link</FormLink>
    </div>
  );
}

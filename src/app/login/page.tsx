import type { Metadata } from "next";
import { AccountForm } from "@/features/auth/account-form";
import { FormLink } from "@/features/auth/form-link";
import { LoginLayout } from "@/features/auth/login-layout";
import { addNextPath, getNextPath } from "@/features/auth/next-path";

export const metadata: Metadata = { title: "Log in | TripCircle" };

type LoginPageProps = PageProps<"/login">;

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <LoginLayout
      photo="/photos/covers/lake.jpg"
      title="Log in"
      description="Open your trips on any phone or computer."
    >
      <LoginCard searchParams={searchParams} />
    </LoginLayout>
  );
}

async function LoginCard({
  searchParams,
}: Pick<LoginPageProps, "searchParams">) {
  const nextPath = getNextPath((await searchParams).next);

  return (
    <div className="grid gap-5">
      <AccountForm nextPath={nextPath} />
      <div className="flex flex-wrap justify-between gap-x-5">
        <FormLink href="/forgot-password">Forgot password?</FormLink>
        <FormLink href={addNextPath("/signup", nextPath)}>
          Create an account
        </FormLink>
      </div>
    </div>
  );
}

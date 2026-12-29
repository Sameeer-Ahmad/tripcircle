import type { Metadata } from "next";
import { AccountForm } from "@/features/auth/account-form";
import { FormLink } from "@/features/auth/form-link";
import { LoginLayout } from "@/features/auth/login-layout";
import { addNextPath, getNextPath } from "@/features/auth/next-path";

export const metadata: Metadata = { title: "Create account | TripCircle" };

type SignupPageProps = PageProps<"/signup">;

export default function SignupPage({ searchParams }: SignupPageProps) {
  return (
    <LoginLayout
      photo="/photos/covers/valley.jpg"
      title="Create account"
      description="It's free. Plan trips with your friends and open them on any phone or computer."
    >
      <SignupCard searchParams={searchParams} />
    </LoginLayout>
  );
}

async function SignupCard({
  searchParams,
}: Pick<SignupPageProps, "searchParams">) {
  const nextPath = getNextPath((await searchParams).next);

  return (
    <div className="grid gap-5">
      <AccountForm isNew nextPath={nextPath} />
      <FormLink href={addNextPath("/login", nextPath)}>
        I already have an account
      </FormLink>
    </div>
  );
}

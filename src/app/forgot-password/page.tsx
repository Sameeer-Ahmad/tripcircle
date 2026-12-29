import type { Metadata } from "next";
import { LoginLayout } from "@/features/auth/login-layout";
import { PasswordLinkForm } from "@/features/auth/password-link-form";

export const metadata: Metadata = { title: "Forgot password | TripCircle" };

export default function ForgotPasswordPage() {
  return (
    <LoginLayout
      photo="/photos/covers/road.jpg"
      title="Forgot your password?"
      description="Type your email and we send you a link to choose a new one."
    >
      <PasswordLinkForm />
    </LoginLayout>
  );
}

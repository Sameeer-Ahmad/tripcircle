"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <PageHeader
        title="Something went wrong"
        description="Please try again in a moment."
      />
      <Button variant="dark" className="mt-8" onClick={retry}>
        Try again
      </Button>
    </main>
  );
}

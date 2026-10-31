import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/lib/auth";
import { HostForm } from "@/components/HostForm";

export const metadata: Metadata = { title: "Become a Host" };

export default function NewListingPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-10 sm:px-10">
      <p className="text-sm font-semibold text-primary-02">Step 1 of 1</p>
      <h1 className="mb-10 mt-1 text-[32px] font-semibold leading-10">List your home on StayNest</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-neutral-01" />}>
        <Gate />
      </Suspense>
    </div>
  );
}

async function Gate() {
  await connection();
  await requireUser("/host/new");
  return <HostForm />;
}

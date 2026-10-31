"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Mail } from "lucide-react";
import { login, signup } from "@/app/actions";
import { Button, GoogleIcon } from "./ui/Button";
import { Input } from "./ui/Input";
import { Tooltip } from "./ui/Display";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next: string }) {
  const [state, action, pending] = useActionState(mode === "login" ? login : signup, undefined);
  const qs = next !== "/" ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="mx-auto my-10 max-w-[568px] overflow-hidden rounded-xl border border-neutral-03 bg-shade-01 shadow-elevation-03">
      <h1 className="border-b border-neutral-03 py-5 text-center text-base font-semibold">
        {mode === "login" ? "Log in" : "Sign up"}
      </h1>
      <div className="p-6">
        <h2 className="mb-6 text-xl font-semibold">Welcome to StayNest</h2>
        <form action={action} className="space-y-3">
          <input type="hidden" name="next" value={next} />
          {mode === "signup" && (
            <Input
              label="Name"
              name="name"
              autoComplete="name"
              required
              defaultValue={state?.fields?.name}
              placeholder="First and last name"
            />
          )}
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state?.fields?.email}
            placeholder="you@example.com"
            icon={<Mail className="size-4" />}
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            placeholder="••••••••"
            helper={mode === "signup" ? "At least 8 characters." : undefined}
            error={state?.error}
          />
          <Button type="submit" loading={pending} className="mt-6!">
            Continue
          </Button>
        </form>

        <div className="my-6 flex items-center gap-4 text-xs text-neutral-07">
          <span className="h-px flex-1 bg-neutral-03" /> or <span className="h-px flex-1 bg-neutral-03" />
        </div>
        <Tooltip text="Social login coming soon" className="w-full">
          <Button type="button" variant="tertiary" icon={<GoogleIcon />} aria-disabled className="px-12">
            Continue with Google
          </Button>
        </Tooltip>

        <p className="mt-6 text-center text-sm">
          {mode === "login" ? (
            <>
              New to StayNest?{" "}
              <Link href={`/signup${qs}`} className="font-semibold underline">
                Sign up
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href={`/login${qs}`} className="font-semibold underline">
                Log in
              </Link>
            </>
          )}
        </p>
        {mode === "login" && (
          <p className="mt-3 text-center text-xs text-neutral-07">
            Demo: demo@staynest.test / password123
          </p>
        )}
      </div>
    </div>
  );
}

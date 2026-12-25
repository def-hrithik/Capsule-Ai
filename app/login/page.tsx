"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { AppHeader } from "@/components/shared/AppHeader";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { env } from "@/lib/env";
import { capsuleApi } from "@/services/capsuleApi";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const isMockMode = env.NEXT_PUBLIC_API_MODE === "mock";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await capsuleApi.login({ email: email.trim(), password });
      router.push("/workspace");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid email or password."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <AppHeader />
      <main
        id="main-content"
        className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-12"
      >
        <div className="flex flex-col gap-5 rounded-[12px] border border-border bg-surface p-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-foreground">Sign in</h1>
            <p className="text-sm text-foreground-secondary">
              {isMockMode
                ? "Mock mode is active — authentication is skipped locally."
                : "Sign in to access your Capsule AI workspace."}
            </p>
          </div>

          {isMockMode ? (
            <Link
              href="/workspace"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-11 w-full justify-center rounded-[10px] bg-primary text-primary-foreground hover:bg-primary-hover"
              )}
            >
              Continue to workspace
            </Link>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="login-email"
                  className="text-xs font-medium text-foreground"
                >
                  Email
                </label>
                <Input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="login-password"
                  className="text-xs font-medium text-foreground"
                >
                  Password
                </label>
                <Input
                  id="login-password"
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error ? (
                <p role="alert" className="text-sm text-error">
                  {error}
                </p>
              ) : null}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="min-h-11 w-full rounded-[10px] bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                {isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

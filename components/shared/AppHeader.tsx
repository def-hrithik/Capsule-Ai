"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User } from "lucide-react";
import { cn } from "cn";
import { CapsuleMark } from "@/components/shared/CapsuleMark";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { env } from "@/lib/env";

export interface AppHeaderProps {
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

const APP_LINKS = [
  { href: "/workspace", label: "Workspace" },
  { href: "/transfer", label: "Transfer" },
] as const;

export function AppHeader({ leftSlot, rightSlot }: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isMockMode = env.NEXT_PUBLIC_API_MODE === "mock";

  React.useEffect(() => {
    const handleUnauthorized = () => {
      router.push("/login");
    };
    window.addEventListener("capsule:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("capsule:unauthorized", handleUnauthorized);
  }, [router]);

  return (
    <header className="sticky top-0 z-40 h-14 w-full border-b border-border bg-background/95 backdrop-blur-xs">
      <div className="mx-auto flex h-full w-full max-w-[1600px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-4">
          {leftSlot}
          <Link
            href="/"
            aria-label="Capsule AI home"
            className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-[15px] font-semibold tracking-tight text-foreground transition-opacity duration-150 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CapsuleMark />
            <span className="hidden truncate sm:inline">Capsule AI</span>
          </Link>

          <nav
            aria-label="Application navigation"
            className="flex items-center gap-0.5 sm:gap-1"
          >
            {APP_LINKS.map((item) => {
              const isActive = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9 sm:px-3 sm:text-sm",
                    isActive
                      ? "bg-surface-secondary text-foreground"
                      : "text-foreground-secondary hover:bg-surface-secondary/60 hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {rightSlot}
          <Badge
            variant="outline"
            className="hidden rounded-md border-border-strong font-mono text-xs text-foreground-secondary sm:inline-flex"
          >
            {isMockMode ? "Mock mode" : "Live API"}
          </Badge>
          <ThemeToggle />
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Session profile (mock mode)"
                  className="size-11 rounded-[10px] border border-transparent text-foreground-secondary hover:border-border hover:bg-surface-secondary sm:size-9"
                />
              }
            >
              <User className="size-4" />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {isMockMode
                ? "Mock session (authentication skipped)"
                : "Signed-in workspace account"}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}

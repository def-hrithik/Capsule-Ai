"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const emptySubscribe = () => () => {};

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = isClient ? resolvedTheme === "dark" : false;
  const nextThemeLabel = isDark
    ? "Switch to light theme"
    : "Switch to dark theme";

  const handleToggle = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleToggle}
            aria-label={nextThemeLabel}
            className={cn(
              "size-11 rounded-[10px] border border-transparent text-foreground-secondary transition-colors duration-150 hover:border-border hover:bg-surface-secondary hover:text-foreground sm:size-10",
              className
            )}
          />
        }
      >
        <span className="relative flex size-4 items-center justify-center">
          <Sun
            className={cn(
              "size-4 transition-transform duration-150",
              isDark ? "scale-100 rotate-0" : "scale-0 -rotate-90 absolute"
            )}
          />
          <Moon
            className={cn(
              "size-4 transition-transform duration-150",
              isDark ? "scale-0 rotate-90 absolute" : "scale-100 rotate-0"
            )}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom">{nextThemeLabel}</TooltipContent>
    </Tooltip>
  );
}

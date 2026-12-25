"use client";

import * as React from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { cn } from "cn";
import { CapsuleMark } from "@/components/shared/CapsuleMark";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NAV_CTA, NAV_LINKS, SITE_METADATA } from "@/content/landing-page";

export interface MobileMenuProps {
  activeSection: string;
}

export function MobileMenu({ activeSection }: MobileMenuProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="size-11 rounded-[10px] md:hidden"
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[min(86vw,20rem)] border-l border-border bg-surface p-0"
      >
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="flex items-center gap-2.5 text-left">
            <CapsuleMark />
            <span className="font-semibold text-foreground">
              {SITE_METADATA.name}
            </span>
          </SheetTitle>
        </SheetHeader>

        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 p-4"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.sectionId;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-[10px] px-3.5 text-[15px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-surface-secondary text-primary"
                    : "text-foreground-secondary hover:bg-surface-secondary hover:text-foreground"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <Separator />

        <div className="p-4">
          <Link
            href={NAV_CTA.href}
            onClick={handleLinkClick}
            className={cn(
              buttonVariants({ size: "lg" }),
              "min-h-11 w-full justify-center rounded-[10px] bg-primary text-[15px] font-medium text-primary-foreground hover:bg-primary-hover"
            )}
          >
            {NAV_CTA.label}
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

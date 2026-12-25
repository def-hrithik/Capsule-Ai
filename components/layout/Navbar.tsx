"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "cn";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { CapsuleMark } from "@/components/shared/CapsuleMark";
import { Container } from "@/components/shared/Container";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { buttonVariants } from "@/components/ui/button";
import { NAV_CTA, NAV_LINKS, SITE_METADATA } from "@/content/landing-page";

export function Navbar() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string>("");

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  React.useEffect(() => {
    const elements = NAV_LINKS.map((link) =>
      document.getElementById(link.sectionId)
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const topEntry = visible[0];
        if (topEntry?.target.id) {
          setActiveSection(topEntry.target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-colors duration-200",
        isScrolled
          ? "border-border bg-background/95 backdrop-blur-xs"
          : "border-transparent bg-background"
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <a
          href="#hero"
          className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-1 text-[15px] font-semibold tracking-tight text-foreground transition-opacity duration-150 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CapsuleMark />
          <span>{SITE_METADATA.name}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.sectionId;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-[10px] px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "text-primary"
                    : "text-foreground-secondary hover:text-foreground"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Link
            href={NAV_CTA.href}
            className={cn(
              buttonVariants({ size: "default" }),
              "hidden min-h-11 rounded-[10px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary-hover active:scale-[0.985] md:inline-flex"
            )}
          >
            {NAV_CTA.label}
          </Link>
          <MobileMenu activeSection={activeSection} />
        </div>
      </Container>
    </header>
  );
}

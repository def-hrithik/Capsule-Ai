import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { CapsuleMark } from "@/components/shared/CapsuleMark";
import { Container } from "@/components/shared/Container";
import { Separator } from "@/components/ui/separator";
import { SITE_METADATA } from "@/content/landing-page";

const FOOTER_LINKS = [
  { label: "Workspace", href: "/workspace" },
  { label: "Problem", href: "#problem" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Engineering", href: "#engineering" },
  { label: "Status", href: "#status" },
  { label: "FAQ", href: "#faq" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-border bg-surface-secondary">
      <Reveal>
        <Container className="py-12 md:py-14">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
            <div className="flex min-w-0 max-w-md flex-col gap-2.5">
              <a
                href="#hero"
                className="inline-flex min-h-11 w-fit items-center gap-2.5 rounded-md text-[15px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <CapsuleMark />
                <span>{SITE_METADATA.name}</span>
              </a>
              <p className="text-sm leading-relaxed text-foreground-secondary">
                {SITE_METADATA.footerDescription}
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap gap-x-6 gap-y-2"
            >
              {FOOTER_LINKS.map((link) =>
                link.href.startsWith("/") ? (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-sm font-medium text-foreground-secondary transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.href}
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-sm font-medium text-foreground-secondary transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </a>
                )
              )}
            </nav>
          </div>

          <Separator className="my-7" />

          <div className="flex flex-col items-start justify-between gap-2 text-[13px] text-text-muted sm:flex-row sm:items-center">
            <p>
              &copy; {SITE_METADATA.year} {SITE_METADATA.name}.
            </p>
            <p className="font-mono">Private repository</p>
          </div>
        </Container>
      </Reveal>
    </footer>
  );
}

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PATHS = [
  "/",
  "/login",
  "/workspace",
  "/transfer?capsule=cap-ecommerce-main&v=2",
] as const;

const WIDTHS = [320, 360, 390, 768, 1280, 1440, 1920] as const;

for (const routePath of PATHS) {
  for (const width of WIDTHS) {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`${routePath} ${width}px ${colorScheme}`, async ({ page }) => {
        const errors: string[] = [];
        page.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });
        page.on("pageerror", (err) => errors.push(err.message));

        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await page.setViewportSize({ width, height: 800 });
        await page.goto(routePath, { waitUntil: "networkidle" });

        // Wait for client hydration & seed data load on app routes
        if (routePath.startsWith("/workspace")) {
          await expect(
            page.getByRole("heading", { name: "E-Commerce Platform" })
          ).toBeVisible();
        } else if (routePath.startsWith("/transfer")) {
          await expect(
            page.getByRole("heading", { name: "Main" })
          ).toBeVisible();
          if (width >= 1024) {
            await expect(page.getByText("Dry-run ready")).toBeVisible({
              timeout: 10_000,
            });
          }
        }

        const offenders = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const inScroller = (el: Element) => {
            for (
              let p = el.parentElement;
              p && p !== document.body;
              p = p.parentElement
            ) {
              if (
                ["auto", "scroll", "hidden"].includes(
                  getComputedStyle(p).overflowX
                )
              ) {
                return true;
              }
            }
            return false;
          };
          return [...document.querySelectorAll("body *")]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return (
                r.width > 1 &&
                (r.right > vw + 1 || r.left < -1) &&
                !inScroller(el)
              );
            })
            .map((el) => `${el.tagName}.${el.getAttribute("class") ?? ""}`)
            .slice(0, 5);
        });

        expect(offenders).toEqual([]);
        const docOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(docOverflow).toBe(false);

        const axeResults = await new AxeBuilder({ page }).analyze();
        expect(axeResults.violations).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  }
}

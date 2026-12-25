import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(
  "C:/Users/admin/.gemini/antigravity/brain/5d9aaa04-df88-45d0-bace-fd6f98ce7dab/scratch"
);

test("landing page navigates to workspace", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  await page.getByRole("link", { name: "Open workspace" }).first().click();
  await expect(page).toHaveURL(/\/workspace$/);
  await expect(
    page.getByRole("heading", { name: "E-Commerce Platform" })
  ).toBeVisible();
});

test("end-to-end workspace to transfer workflow and screenshots", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/workspace");

  await expect(
    page.getByRole("heading", { name: "E-Commerce Platform" })
  ).toBeVisible();
  await expect(
    page.getByText("Architecture & Payments Planning").first()
  ).toBeVisible();

  // 1. Workspace desktop light & dark screenshots
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "app-workspace-desktop-light.png"),
    fullPage: true,
  });

  await page.getByRole("button", { name: /Switch to dark theme/i }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "app-workspace-desktop-dark.png"),
    fullPage: true,
  });

  // Switch back to light for flow tests
  await page.getByRole("button", { name: /Switch to light theme/i }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);

  // 2. Create project
  await page.getByRole("button", { name: "New project" }).click();
  await page.getByLabel(/Project name/i).fill("Billing Service");
  await page.getByLabel(/Short description/i).fill("Subscription webhook API");
  await page.getByLabel(/Project goal/i).fill("Process Stripe billing reliably");
  await page.getByRole("button", { name: "Create project" }).click();

  await expect(
    page.getByRole("heading", { name: "Billing Service" })
  ).toBeVisible();

  // 3. Ingest conversation with secret redaction
  await page.getByRole("tab", { name: "Ingest" }).click();
  await page.getByLabel("Conversation title").fill("Stripe Webhook Plan");
  await page
    .getByLabel("Transcript text")
    .fill(
      [
        "You: Use PostgreSQL for billing state and avoid sk-proj-secretkeyvalue1234567890 in logs.",
        "ChatGPT: Agreed. Task: implement Stripe signature verification.",
        "You: Convention: keep all API schemas in snake_case.",
      ].join("\n")
    );

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "app-ingestion-desktop.png"),
    fullPage: true,
  });

  await page.getByRole("button", { name: "Add conversation" }).click();
  await expect(page.getByText(/1 potential secret detected and redacted/i)).toBeVisible();

  await page.getByRole("button", { name: "Confirm & Add conversation" }).click();
  await expect(page.getByRole("button", { name: "Extract context" })).toBeVisible();

  // 4. Extract memories
  await page.getByRole("button", { name: "Extract context" }).click();
  await expect(page.getByRole("tab", { name: /Review/i })).toHaveAttribute(
    "aria-selected",
    "true",
    { timeout: 15_000 }
  );
  await expect(
    page.getByRole("heading", { name: /Extracted memories \([1-9]/i })
  ).toBeVisible();

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "app-memory-review-desktop.png"),
    fullPage: true,
  });

  // 5. Exclude & restore memory, then Save Capsule v1 and v2
  const excludeButtons = page.getByRole("button", {
    name: "Exclude",
    exact: true,
  });
  await excludeButtons.first().click();
  await expect(page.getByRole("button", { name: /Excluded \(1\)/i })).toBeVisible();
  await page.getByRole("button", { name: /Excluded \(1\)/i }).click();
  await page.getByRole("button", { name: "Restore" }).click();
  await page.getByRole("button", { name: /Active & superseded/i }).click();

  await page.getByRole("button", { name: "Save version" }).click();
  await expect(page.getByText(/v1 \(latest\)/i)).toBeVisible({ timeout: 10_000 });

  await page.getByRole("button", { name: "Save version" }).click();
  await expect(page.getByText(/v2 \(latest\)/i)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/v1 \(read-only\)/i)).toBeVisible();

  // 6. Transfer flow
  await page.getByRole("link", { name: "Transfer this version" }).click();
  await expect(page).toHaveURL(/\/transfer\?capsule=.*&v=2/);
  await expect(page.getByRole("heading", { name: "Main" })).toBeVisible();
  await expect(page.getByLabel("Generated handoff prompt")).toContainText(
    "Billing Service"
  );

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "app-transfer-desktop.png"),
    fullPage: true,
  });

  // Toggle Include none -> handoff stays valid with mandatory goal/constraints
  await page.getByRole("button", { name: "Include none" }).click();
  await expect(page.getByText(/0 of \d+ memories selected/i)).toBeVisible();
  await expect(page.getByText("Dry-run ready")).toBeVisible({ timeout: 10_000 });

  // 7. Mobile screenshots (Workspace + Transfer)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("tab", { name: "Handoff Preview" }).click();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "app-transfer-mobile.png"),
    fullPage: true,
  });

  await page.goto("/workspace");
  await expect(
    page.getByRole("heading", { name: "Billing Service" })
  ).toBeVisible();
  await expect(page.getByText("Stripe Webhook Plan").first()).toBeVisible();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "app-workspace-mobile-light.png"),
    fullPage: true,
  });

  await page.getByRole("button", { name: /Switch to dark theme/i }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "app-workspace-mobile-dark.png"),
    fullPage: true,
  });

  // 8. Empty state on /transfer without capsule param
  await page.goto("/transfer");
  await expect(page.getByText("No Capsule selected.")).toBeVisible();
});

import { test, expect } from "@playwright/test";
import { seedE2ECampaignUser } from "./campaign.seed";
import { cleanupE2ECampaignUser } from "./campaign-cleanup.seed";

const host: string = process.env.APP_URL || "http://localhost:3000";

test.beforeAll(async () => {
    await seedE2ECampaignUser();
});

test.afterAll(async () => {
    await cleanupE2ECampaignUser();
});

test.beforeEach(async ({ page }) => {
    test.setTimeout(60_000); // 1 minutes
    await page.goto(`${host}/signin`);
    await expect(page).toHaveTitle(/Sign-in/);
    await page
        .getByRole("textbox", { name: "Business Email Address" })
        .type("e2e@test.com");
    await page.getByRole("textbox", { name: "Password" }).type("123123");
    await page.getByRole("button", { name: "Sign in" }).first().click();

    // Skip phone verification

    // await page.waitForTimeout(5000);
    // await expect(
    //     page.getByRole("textbox", { name: "Phone Number" }),
    // ).toBeVisible();

    // await page
    //     .getByRole("textbox", { name: "Phone Number" })
    //     .type("+66898888888");

    // await page.getByRole("button", { name: "Verify" }).click();

    await page.waitForTimeout(15000);
    await expect(page.getByRole("link", { name: "Campaigns" })).toBeVisible();
});

test("Create campaigns", async ({ page }) => {
    test.setTimeout(240_000); // 4 minutes

    // Redirect to create campaigns page
    await page.goto(`${host}/campaigns/`);

    await page.waitForTimeout(15000);
    await expect(page.getByRole("link", { name: "Campaigns" })).toBeVisible();

    await page.evaluate(() => {
        window.scrollBy(0, window.innerHeight); // scroll down by 1 screen height
    });

    // Create campaign
    await page.waitForTimeout(15000);
    await expect(
        page.getByRole("button", { name: "Create a campaign" }),
    ).toBeVisible();

    await page
        .getByRole("button", { name: "Create a campaign" })
        .scrollIntoViewIfNeeded();

    await page.getByRole("button", { name: "Create a campaign" }).click();

    await page.waitForTimeout(5000);
    await expect(
        page.getByRole("textbox", { name: "https://www.example.com" }),
    ).toBeVisible();

    // Create campaign
    await page
        .getByRole("textbox", { name: "https://www.example.com" })
        .clear();
    await page
        .getByRole("textbox", { name: "https://www.example.com" })
        .type("https://redis.com");

    await page.getByRole("button", { name: "Generate campaign" }).click();

    await page.waitForTimeout(45000);
    await expect(
        page.getByRole("link", { name: "Launch Campaign" }),
    ).toBeVisible();

    await page
        .locator("div")
        .filter({
            hasText:
                /^Buyer PersonasDefine who would buy your product and their challenges$/,
        })
        .nth(1)
        .click();

    await page.getByRole("link", { name: "Launch Campaign" }).click();

    await page.waitForTimeout(10000);
    await expect(
        page.getByRole("button", { name: "Launch campaign" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Launch campaign" }).click();

    await page.waitForTimeout(25000);
    await expect(page.getByRole("link", { name: "Unibox" })).toBeVisible();

    await page.goto(`${host}/unibox/`);

    await page.waitForTimeout(5000);
    await expect(
        page.getByRole("heading", { name: "Campaign for Redis" }),
    ).toBeVisible();

    await page.getByRole("heading", { name: "Campaign for Redis" }).click();

    await page.waitForTimeout(5000);

    await expect(page.getByText("Running")).toBeVisible();
});

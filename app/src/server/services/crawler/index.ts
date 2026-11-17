import log from "@/server/utils/log";
import randomUseragent from "random-useragent";
import puppeteer, { Browser, Page } from "puppeteer";
import { ApiError } from "@/common/models/api/ApiError";

export interface CrawlerOptions {
    url: string;
    timeoutInSeconds?: number;
}

const DEFAULT_USER_AGENT =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";

export async function crawl(options: CrawlerOptions): Promise<string> {
    const timeout = options.timeoutInSeconds
        ? options.timeoutInSeconds * 1000
        : 120_000;

    let browser: Browser | null = null;
    let page: Page | null = null;
    try {
        log.debug(`Crawling: ${options.url}`);

        browser = await puppeteer.launch({
            args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"],
            timeout,
        });
        //Randomize User agent or Set a valid one
        const UA = randomUseragent.getRandom() || DEFAULT_USER_AGENT;
        page = await browser.newPage();

        //Randomize viewport size
        await page.setViewport({
            width: 1920 + Math.floor(Math.random() * 100),
            height: 3000 + Math.floor(Math.random() * 100),
            deviceScaleFactor: 1,
            hasTouch: false,
            isLandscape: false,
            isMobile: false,
        });

        await page.setUserAgent(UA);
        await page.setJavaScriptEnabled(true);
        page.setDefaultNavigationTimeout(timeout);

        await page.setRequestInterception(true);
        page.on("request", (req) => {
            const url = req.url();
            if (
                req.resourceType() == "stylesheet" ||
                req.resourceType() == "font" ||
                req.resourceType() == "image" ||
                url.includes("intercom") ||
                url.includes("cookiebot")
            ) {
                req.abort();
            } else {
                req.continue();
            }
        });

        await page.evaluateOnNewDocument(() => {
            // Pass webdriver check
            Object.defineProperty(navigator, "webdriver", {
                get: () => false,
            });
        });

        await page.evaluateOnNewDocument(() => {
            // Pass chrome check
            // @ts-expect-error - chrome doesn't exist on Window
            window.chrome = {
                runtime: {},
                // etc.
            };
        });

        await page.evaluateOnNewDocument(() => {
            //Pass notifications check
            const originalQuery = window.navigator.permissions.query;
            return (window.navigator.permissions.query = (parameters) =>
                // @ts-expect-error
                parameters.name === "notifications"
                    ? Promise.resolve({ state: Notification.permission })
                    : originalQuery(parameters));
        });

        await page.evaluateOnNewDocument(() => {
            // Overwrite the `plugins` property to use a custom getter.
            Object.defineProperty(navigator, "plugins", {
                // This just needs to have `length > 0` for the current test,
                // but we could mock the plugins too if necessary.
                get: () => [1, 2, 3, 4, 5],
            });
        });

        await page.evaluateOnNewDocument(() => {
            // Overwrite the `languages` property to use a custom getter.
            Object.defineProperty(navigator, "languages", {
                get: () => ["en-US", "en"],
            });
        });

        const response = await page.goto(options.url, {
            waitUntil: "networkidle2",
            timeout,
        });

        if (response?.ok() === false) {
            const content = await page.content();
            log.error("Failed to crawl page", {
                url: options.url,
                response,
                content,
            });

            await page.close();
            await browser.close();

            throw new ApiError({
                status: 404,
                message: "Page to crawl not found",
            });
        }

        // Inject CSS to hide popups
        await page.addStyleTag({
            content: `
                .popup, .modal, .cookie-banner, .newsletter, [role="dialog"] {
                    display: none !important;
                    visibility: hidden !important;
                    opacity: 0 !important;
                }
            `,
        });

        // Remove popup elements from the DOM
        await page.evaluate(() => {
            document
                .querySelectorAll(
                    '.popup, .modal, .cookie-banner, .newsletter, [role="dialog"]',
                )
                .forEach((el) => el.remove());
        });

        const content = await page.$eval("body", (el) => el.innerText);
        await page.close();
        await browser.close();
        log.debug(`Crawled: ${options.url}`, { content });

        return content;
    } catch (error) {
        if (page) {
            await page.close();
            page = null;
        }
        if (browser) {
            await browser.close();
            browser = null;
        }
        log.error(`Error for route [${options.url}]`, {
            error,
        });

        throw error;
    }
}

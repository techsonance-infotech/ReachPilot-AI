import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import fs from "fs";
import path from "path";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import { jobStatus } from "../../models/jobs";
import { downloadFileFromS3, uploadFileToS3 } from "../../services/s3";
import { Semaphore } from "async-mutex";
import config from "@/config";
import logger from "@/services/log";
import { CampaignVideoRow, genericStatus } from "@reachpilot-ai/db";
import {
    getCampaign,
    getContact,
    updateCampaignVideo,
    updateCampaignMetadataPath,
    updateCampaignVideoByVideoId,
    getCustomDomain,
} from "@/tasks/processCampaignVideo/database";

ffmpeg.setFfmpegPath(ffmpegPath!);
const commonResolution = { width: 1920, height: 1080 };
const videoBitrate = "10M";
const videoCRF = 18;
const audioBitrate = "192k";
const crawlerSemaphore = new Semaphore(1); // Allow only 1 crawler at a time

const PLAY_BUTTON_GIF_PATH = path.join(
    __dirname,
    "..",
    "..",
    "assets",
    "playbutton.gif",
);
puppeteer.use(StealthPlugin());

// 🔒 Security function to sanitize filenames for path construction
function sanitizeFilename(filename: string): string {
    if (!filename || typeof filename !== "string") {
        throw new Error("Invalid filename");
    }

    // Remove path traversal characters and keep only safe characters
    const sanitized = filename.replace(/[^a-zA-Z0-9.-]/g, "_");

    // Ensure filename is not empty and doesn't start with dots
    if (!sanitized || sanitized.startsWith(".")) {
        throw new Error("Invalid filename after sanitization");
    }

    // Limit filename length
    if (sanitized.length > 100) {
        throw new Error("Filename too long");
    }

    return sanitized;
}

export async function processCampaignVideoMessage(
    campaignVideo: CampaignVideoRow,
) {
    const campaignVideoId = campaignVideo.id;
    const log = logger.child({
        campaignVideoId,
    });

    if (campaignVideo.campaign_id === null) {
        log.error("Campaign video has no campaign id", {
            campaignVideoId: campaignVideo.id,
        });
        throw new Error("Campaign video has no campaign id");
    }
    if (campaignVideo.contact_id === null) {
        log.error("Campaign video has no contact id", {
            campaignVideoId: campaignVideo.id,
        });
        throw new Error("Campaign video has no contact id");
    }
    if (campaignVideo.title === null) {
        log.error("Campaign video has no banner text", {
            campaignVideoId: campaignVideo.id,
        });
        throw new Error("Campaign video has no banner text");
    }

    const campaign = await getCampaign(campaignVideo.campaign_id);
    if (!campaign) {
        log.error("Campaign not found", {
            campaignId: campaignVideo.campaign_id,
        });
        throw new Error("Campaign not found");
    }
    if (
        campaign.pitch_video_url === null ||
        campaign.intro_video_url === null
    ) {
        log.error("Campaign pitch or intro video url not found", {
            campaignId: campaignVideo.campaign_id,
        });
        throw new Error("Campaign pitch or intro video url not found");
    }
    const contact = await getContact(campaignVideo.contact_id);
    if (!contact) {
        log.error("Contact not found", {
            contactId: campaignVideo.contact_id,
        });
        throw new Error("Contact not found");
    }
    const contactWebsiteUrl =
        contact.website_url || contact.organization?.website_url;
    if (!contactWebsiteUrl) {
        log.error("Contact website url not found", {
            contactId: campaignVideo.contact_id,
        });
        throw new Error("Contact website url not found");
    }

    let jobDir: string = "";
    try {
        const url = new URL(contactWebsiteUrl);
        url.protocol = config.app.isProd ? "https" : "http";
        url.host = url.host.replace("www.", "");

        await updateCampaignVideo({
            id: campaignVideoId,
            video_status: jobStatus.Values.PROCESSING,
        });

        // 🔒 SECURITY FIX: Sanitize campaignVideoId before using in path construction
        const sanitizedCampaignVideoId = sanitizeFilename(campaignVideoId);

        jobDir = path.join("/app/videos", sanitizedCampaignVideoId);
        if (!fs.existsSync(jobDir)) {
            fs.mkdirSync(jobDir, { recursive: true });
        }

        const appVideoPath = path.join(jobDir, "app-video.mp4");
        const userVideoPath = path.join(jobDir, "user-video.mp4");
        const step1output = path.join(
            jobDir,
            `step1_${sanitizedCampaignVideoId}.mp4`,
        );
        const step2output = path.join(
            jobDir,
            `step2_${sanitizedCampaignVideoId}.mp4`,
        );
        const step3output = path.join(
            jobDir,
            `step3_${sanitizedCampaignVideoId}.mp4`,
        );
        const outputGif = path.join(
            jobDir,
            `output_${sanitizedCampaignVideoId}.gif`,
        );
        const outputVideo = path.join(
            jobDir,
            `output_${sanitizedCampaignVideoId}.mp4`,
        );

        const userVideoS3Key = decodeURIComponent(
            new URL(campaign.intro_video_url).pathname.slice(1),
        );
        const appVideoS3Key = decodeURIComponent(
            new URL(campaign.pitch_video_url).pathname.slice(1),
        );

        // Download appVideo and userVideo from s3
        await downloadFileFromS3(
            config.aws.s3.inputBucket,
            userVideoS3Key,
            userVideoPath,
        );
        await downloadFileFromS3(
            config.aws.s3.inputBucket,
            appVideoS3Key,
            appVideoPath,
        );

        //0. Get the length of uservideo
        const userVideoMeta = await getVideoMetadata(userVideoPath, log);
        const userVideoDuration = userVideoMeta.format?.duration || 5;

        // 1. Create 5 second website video
        await createWebsiteVideo(
            campaignVideoId,
            url.toString(),
            step1output,
            userVideoDuration,
            log,
        );

        // 2. Add user video to 5 second video
        await createOverlayVideo(
            step1output,
            userVideoPath,
            step2output,
            userVideoDuration,
            log,
        );

        // 3. Add 2 additional overlays - play button & text overlay
        await createTextandPlayOverlay(
            step2output,
            campaignVideo.title,
            step3output,
            log,
        );

        // 4. Convert the 5 second video to a gif
        await convertVideoToGif(step3output, outputGif, log);

        // 5. Create promo video by appending the 5s video with the demo video
        await prependVideo(jobDir, step2output, appVideoPath, outputVideo, log);

        // 6. Upload files to s3
        log.info("Uploading output videos to S3");
        const s3GifUrl = await uploadFileToS3(
            config.aws.s3.outputBucket,
            `${campaign.id}/output_${campaignVideoId}.gif`,
            outputGif,
        );
        const s3VideoUrl = await uploadFileToS3(
            config.aws.s3.outputBucket,
            `${campaign.id}/output_${campaignVideoId}.mp4`,
            outputVideo,
        );
        const customDomain = await getCustomDomain(campaign.workspace_id);
        const domain = customDomain
            ? `v.${customDomain.domain}`
            : new URL(config.landingPageService.URL).host;
        const gifUrl = new URL(s3GifUrl);
        gifUrl.host = domain;
        // Insert /f/ at the beginning of the pathname
        // To proxy the requests through the landing page service to S3
        gifUrl.pathname = `/f${gifUrl.pathname}`;
        gifUrl.protocol = config.app.isProd ? "https" : "http";
        const videoUrl = new URL(s3VideoUrl);
        videoUrl.host = domain;
        videoUrl.pathname = `/f${videoUrl.pathname}`;
        videoUrl.protocol = config.app.isProd ? "https" : "http";
        const landingPageUrl = new URL(
            `${config.app.isProd ? "https" : "http"}://${domain}/${campaignVideoId}`,
        );
        log.info("Finished uploading output videos to S3 successfully");

        // 7. Update task status
        await updateCampaignVideo({
            id: campaignVideoId,
            video_status: jobStatus.Values.SUCCESS,
            video_url: videoUrl.toString(),
            gif_url: gifUrl.toString(),
        });

        const updated = await updateCampaignVideoByVideoId(
            campaign.id,
            campaignVideo.id,
            jobStatus.Values.SUCCESS,
            {
                gif_url: gifUrl.toString(),
                landing_page_url: landingPageUrl.toString(),
            },
            log,
        );

        if (!updated) {
            log.warn(
                "No matching PROCESSING video found to update to SUCCESS",
                {
                    campaignVideoId: campaignVideo.id,
                },
            );
        }

        if (
            campaign.metadata?.wizard?.steps?.video?.preview?.status ===
                genericStatus.Values.Loading &&
            campaign.metadata?.wizard?.steps?.video?.preview
                ?.campaignVideoId === campaignVideo.id
        ) {
            // Update preview data directly using JSON path update
            await updateCampaignMetadataPath(
                campaign.id,
                "wizard.steps.video.preview",
                {
                    status: genericStatus.Values.Success,
                    campaignVideoId: campaignVideo.id,
                    landingPageUrl: landingPageUrl.toString(),
                },
                log,
            );
        }
    } catch (error) {
        log.error("Error processing campaign video message", {
            error,
        });
        await updateCampaignVideo({
            id: campaignVideoId,
            video_status: jobStatus.Values.ERROR,
        });

        const errorUpdated = await updateCampaignVideoByVideoId(
            campaign.id,
            campaignVideo.id,
            jobStatus.Values.ERROR,
            {},
            log,
        );

        if (!errorUpdated) {
            log.warn("No matching PROCESSING video found to update to ERROR", {
                campaignVideoId: campaignVideo.id,
            });
        }
        if (
            campaign.metadata?.wizard?.steps?.video?.preview?.status ===
                genericStatus.Values.Loading &&
            campaign.metadata?.wizard?.steps?.video?.preview
                ?.campaignVideoId === campaignVideo.id
        ) {
            await updateCampaignMetadataPath(
                campaign.id,
                "wizard.steps.video.preview",
                {
                    status: genericStatus.Values.Error,
                },
            );
        }

        throw error;
    } finally {
        if (jobDir) {
            cleanupDir(jobDir);
        }
    }
}

function cleanupDir(jobDir: string, log = logger) {
    try {
        if (fs.existsSync(jobDir)) {
            fs.rmSync(jobDir, { recursive: true });
            log.info(`Directory ${jobDir} has been removed successfully.`);
            return;
        }

        log.info(`Directory ${jobDir} does not exist.`);
    } catch (error) {
        log.error(`Error while trying to remove directory ${jobDir}`, {
            error,
        });
    }
}

async function captureWebsiteScreenshots(
    campaignVideoId: string,
    websiteUrl: string,
    duration: number,
    frameRate: number,
    log = logger,
): Promise<string> {
    // Use a mutex to ensure only one crawler is running at a time
    // Otherwise the service may run out of memory
    const [, release] = await crawlerSemaphore.acquire();

    let browser;
    let page;
    // 🔒 SECURITY FIX: Sanitize campaignVideoId before using in path construction
    const sanitizedCampaignVideoId = sanitizeFilename(campaignVideoId);
    const screenshotsDir = path.join(
        "/app/videos",
        `screenshots_${sanitizedCampaignVideoId}`,
    );

    try {
        log.info("Website screenshot capture starting", {
            websiteUrl,
            duration,
        });
        log.debug("Launching puppeteer with headless browser");
        browser = await puppeteer.launch({
            headless: true,
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-accelerated-2d-canvas",
                "--disable-gpu",
                "--window-size=1366,768",
                "--hide-scrollbars",
                "--disable-notifications",
                "--disable-extensions",
                "--force-device-scale-factor=1",
                "--disable-blink-features=AutomationControlled",
                "--disable-web-security",
                "--start-maximized",
                "--no-first-run",
                "--no-zygote",
                "--disable-features=IsolateOrigins,site-per-process,SitePerProcess",
                "--flag-switches-begin --disable-site-isolation-trials --flag-switches-end",
                "--disable-infobars",
                "--window-position=0,0",
                "--ignore-certifcate-errors",
                "--ignore-certifcate-errors-spki-list",
                "--disable-site-isolation-trials",
                "--disable-features=IsolateOrigins",
                "--deterministic-fetch",
                "--disable-background-timer-throttling",
                "--disable-backgrounding-occluded-windows",
                "--disable-renderer-backgrounding",
                "--ignore-ssl-errors",
            ],
            protocolTimeout: 120000,
            defaultViewport: { width: 1366, height: 768 },
        });
        log.info("Puppeteer browser launched successfully");

        log.debug("Creating new browser page");
        page = await browser.newPage();
        log.info("Browser page created successfully");

        await page.setRequestInterception(true);
        page.on("request", (req) => {
            const url = req.url();
            if (url.includes("intercom") || url.includes("cookiebot")) {
                req.abort();
            } else {
                req.continue();
            }
        });

        log.debug(`Navigating to website: ${websiteUrl}`);

        try {
            const response = await page.goto(websiteUrl, {
                waitUntil: "networkidle2",
                timeout: 120000,
            });

            if (!response) {
                log.error(`Failed to get response from ${websiteUrl}`);
                throw new Error(`Failed to get response from ${websiteUrl}`);
            }

            const status = response.status();
            log.info(`Navigation complete. Status code: ${status}`, {
                url: response.url(),
                status,
                ok: response.ok(),
            });

            if (status >= 400) {
                log.error(`Website returned error status: ${status}`, {
                    url: response.url(),
                });
            }
        } catch (navigationError: unknown) {
            const error =
                navigationError instanceof Error
                    ? navigationError
                    : new Error(String(navigationError));
            log.error("Navigation to website failed", {
                websiteUrl,
                error,
                errorMessage: error.message,
                errorStack: error.stack,
            });
            throw navigationError;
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
        await page.evaluate(function () {
            // @ts-expect-error window is defined under the context of puppeteer
            document
                .querySelectorAll(
                    '.popup, .modal, .cookie-banner, .newsletter, [role="dialog"]',
                )
                .forEach(function (el: unknown) {
                    // @ts-expect-error el is of type HTMLElement
                    el.remove();
                });
        });

        log.debug("Creating screenshots directory if it doesn't exist");
        if (!fs.existsSync(screenshotsDir)) {
            fs.mkdirSync(screenshotsDir, { recursive: true });
            log.info(`Created screenshots directory: ${screenshotsDir}`);
        }

        const totalFrames = Math.ceil(duration * frameRate);
        const viewportHeight = page.viewport()?.height || 768;
        log.info(`Will capture ${totalFrames} frames at ${frameRate} FPS`, {
            viewportHeight,
            duration,
        });

        for (let i = 0; i < totalFrames; i++) {
            const screenshotPath = `${screenshotsDir}/screenshot_${i.toString().padStart(3, "0")}.png`;

            try {
                await page.screenshot({
                    path: screenshotPath,
                });
            } catch (screenshotError: unknown) {
                const error =
                    screenshotError instanceof Error
                        ? screenshotError
                        : new Error(String(screenshotError));
                log.error(`Failed to take screenshot ${i + 1}`, {
                    error,
                    errorMessage: error.message,
                    errorStack: error.stack,
                });
                throw screenshotError;
            }

            const scrollStep = viewportHeight / totalFrames;

            try {
                await page.evaluate((scrollStep: number) => {
                    // @ts-expect-error window is defined under the context of puppeteer
                    window.scrollBy(0, scrollStep);
                }, scrollStep);
            } catch (scrollError: unknown) {
                const error =
                    scrollError instanceof Error
                        ? scrollError
                        : new Error(String(scrollError));
                log.error("Error scrolling page", {
                    error,
                    errorMessage: error.message,
                    errorStack: error.stack,
                });
                throw scrollError;
            }
        }

        log.info("All screenshots captured successfully", {
            totalFrames,
            screenshotsDir,
        });
        return screenshotsDir;
    } catch (error: unknown) {
        const err = error instanceof Error ? error : new Error(String(error));
        log.error("Error capturing screenshots", {
            error,
            errorMessage: err.message,
            errorStack: err.stack,
            errorType: err.constructor.name,
            puppeteerState: {
                browserInitialized: !!browser,
                pageInitialized: !!page,
                websiteUrl,
            },
        });
        throw error;
    } finally {
        log.info("Website screenshot capture cleanup starting");
        if (page) {
            try {
                log.debug("Closing puppeteer page");
                await page.close();
                log.debug("Puppeteer page closed successfully");
            } catch (pageCloseError) {
                log.error("Error closing puppeteer page", {
                    error: pageCloseError,
                });
            }
        }
        if (browser) {
            try {
                log.debug("Closing puppeteer browser");
                await browser.close();
                log.debug("Puppeteer browser closed successfully");
            } catch (browserCloseError) {
                log.error("Error closing puppeteer browser", {
                    error: browserCloseError,
                });
            }
        }
        log.info("Releasing crawler semaphore");
        release();
        log.info("Website screenshot capture cleanup completed");
    }
}

async function createVideoFromScreenshots(
    screenshotsDir: string,
    outputPath: string,
    frameRate: number,
    duration: number,
    log = logger,
): Promise<void> {
    try {
        log.info("Creating video from screenshots");
        await new Promise<void>((resolve, reject) => {
            ffmpeg()
                .input(`${screenshotsDir}/screenshot_%03d.png`)
                .inputFPS(frameRate)
                .videoCodec("libx264")
                .outputOptions("-pix_fmt", "yuv420p")
                .duration(duration)
                .save(outputPath)
                .on("end", () => {
                    log.info("Video created successfully");
                    fs.rmSync(screenshotsDir, { recursive: true, force: true });
                    resolve();
                })
                .on("error", (err) => {
                    log.error("Error creating video", {
                        error: err,
                    });
                    reject(err);
                });
        });
    } catch (error) {
        log.error("Error in createVideoFromScreenshots", {
            error,
        });
        throw error;
    }
}

async function createWebsiteVideo(
    campaignVideoId: string,
    websiteUrl: string,
    outputPath: string,
    duration = 5,
    log = logger,
) {
    try {
        const frameRate = 30;
        const screenshotsDir = await captureWebsiteScreenshots(
            campaignVideoId,
            websiteUrl,
            duration,
            frameRate,
            log,
        );

        await createVideoFromScreenshots(
            screenshotsDir,
            outputPath,
            frameRate,
            duration,
            log,
        );
    } catch (error) {
        log.error("Error in createWebsiteVideo", {
            error,
        });
        throw error;
    }
}

/**
 * Creates a video with the specified overlay.
 *
 * @param inputVideo1
 * @param inputVideo2
 * @param outputVideo
 */
async function createOverlayVideo(
    websiteVideo: string,
    userVideo: string,
    outputVideo: string,
    duration = 5,
    log = logger,
) {
    try {
        log.info("Pitch overlay creation starting");
        // Get metadata for the first video
        const metadata1 = await getVideoMetadata(websiteVideo, log);
        const videoStream1 = metadata1.streams[0];
        if (!videoStream1) {
            throw new Error("No video stream found in input video 1");
        }
        const { width: width1, height: height1 } = videoStream1;

        // Get metadata for the second video
        const metadata2 = await getVideoMetadata(userVideo, log);
        const videoStream2 = metadata2.streams[0];
        if (!videoStream2) {
            throw new Error("No video stream found in input video 2");
        }
        const { width: width2, height: height2 } = videoStream2;

        // Calculate dimensions and positions for the overlay
        const newWidthVid = Math.floor((width2 || 1366) * 0.2);
        const newHeightVid = Math.floor((height2 || 768) * 0.2);
        const xPosVid = (width1 || 1366) - newWidthVid - 10; // 10 pixels margin from the right
        const yPosVid = (height1 || 768) - newHeightVid - 10; // 10 pixels margin from the bottom

        // Process the video with FFmpeg
        await new Promise<void>((resolve, reject) => {
            ffmpeg(websiteVideo)
                .input(userVideo)
                .complexFilter([
                    `[1:v]scale=${newWidthVid}:${newHeightVid}[scaledVid]`,
                    `[0:v][scaledVid]overlay=${xPosVid}:${yPosVid}`,
                ])
                .duration(duration)
                .output(outputVideo)
                .on("end", () => {
                    log.info("Pitch overlay finished successfully");
                    resolve();
                })
                .on("error", (err) => {
                    log.error("Error during pitch overlay processing", {
                        error: err,
                    });
                    reject(err);
                })
                .run();
        });
    } catch (error) {
        log.error("Error in createOverlayVideo", {
            error,
        });
        throw error;
    }
}

/**
 * Creates a video with the specified overlay.
 *
 * @param inputVideo1
 * @param inputVideo2
 * @param outputVideo
 */
async function createTextandPlayOverlay(
    websiteVideo: string,
    bannerMsg: string,
    outputVideo: string,
    log = logger,
) {
    try {
        log.info("Banner and play-button overlay creation starting");
        const metadata1 = await getVideoMetadata(websiteVideo, log);
        const videoStream1 = metadata1.streams[0];
        if (!videoStream1) {
            throw new Error("No video stream found in input video 1");
        }
        const { width: width1, height: height1 } = videoStream1;

        const metadata3 = await getVideoMetadata(PLAY_BUTTON_GIF_PATH, log);
        const videoStream3 = metadata3.streams[0];
        if (!videoStream3) {
            throw new Error("No video stream found in input GIF");
        }
        const { width: width3, height: height3 } = videoStream3;
        const newWidthGif = Math.floor(width3 || 100);
        const newHeightGif = Math.floor(height3 || 100);
        const xPosGif = ((width1 || 1366) - newWidthGif) / 2; // Center horizontally
        const yPosGif = ((height1 || 768) - newHeightGif) / 2; // Center vertically

        const bannerHeight = 100;
        const bannerColor = "#333333";
        const fontSize = 50;
        const fontColor = "#F5F5F5";

        await new Promise<void>((resolve, reject) => {
            ffmpeg(websiteVideo)
                .input(PLAY_BUTTON_GIF_PATH)
                .complexFilter([
                    `[1:v]scale=${newWidthGif}:${newHeightGif}[scaledGif]`,
                    `[0:v][scaledGif]overlay=${xPosGif}:${yPosGif}[bg2]`,
                    `[bg2]drawbox=x=0:y=0:w=iw:h=${bannerHeight}:color=${bannerColor}:t=fill[bg3]`,
                    `[bg3]drawtext=text='${bannerMsg}':fontsize=${fontSize}:fontcolor=${fontColor}
              :font=bold:x=(w-text_w)/2:y=${bannerHeight / 2 - fontSize / 2}:shadowcolor=black:shadowx=2:shadowy=2`,
                ])
                .output(outputVideo)
                .on("end", () => {
                    log.info(
                        "Banner and play-button overlay finished successfully",
                    );
                    resolve();
                })
                .on("error", (err) => {
                    log.error(
                        "Error during Banner and play-button overlay task",
                        {
                            error: err,
                        },
                    );
                    reject(err);
                })
                .run();
        });
    } catch (error) {
        log.error("Error in createTextandPlayOverlay", {
            error,
        });
        throw error;
    }
}

/**
 * Converts a video to a GIF.
 *
 * @param inputVideo - Path to the input video file.
 * @param outputGif - Path where the output GIF will be saved.
 * @returns A promise that resolves when the conversion is complete.
 */
async function convertVideoToGif(
    inputVideo: string,
    outputGif: string,
    log = logger,
): Promise<void> {
    try {
        log.info("Gif video creation starting");
        await new Promise<void>((resolve, reject) => {
            ffmpeg(inputVideo)
                .outputOptions([
                    "-vf",
                    "fps=5", // Set frame rate to 5 frames per second
                    "-loop",
                    "0", // Loop the GIF indefinitely
                ])
                .toFormat("gif")
                .on("end", () => {
                    log.info("Gif video creation finished successfully");
                    resolve();
                })
                .on("error", (error) => {
                    log.error("An error occurred in convertVideoToGif", {
                        error,
                    });
                    reject(error);
                })
                .save(outputGif);
        });
    } catch (error) {
        log.error("An error occurred in convertVideoToGif", {
            error,
        });
        throw error;
    }
}

/**
 * Prepares and concatenates two videos, with the first video being prepended to the main video.
 * @param prependVideoPath
 * @param mainVideoPath
 * @param outputVideoPath
 * @returns A promise that resolves when the entire process is complete.
 */
async function prependVideo(
    jobDir: string,
    prependVideoPath: string,
    mainVideoPath: string,
    outputVideoPath: string,
    log = logger,
): Promise<void> {
    log.info("Prepend video creation starting");

    const videoPaths = [prependVideoPath, mainVideoPath];
    const preparedPaths = videoPaths.map(
        (_, i) => `${jobDir}/prepared_${i}.mp4`,
    );

    try {
        // Reencode videos
        await Promise.all(
            preparedPaths.map(async (outputPath, i) => {
                await reencodeVideo(videoPaths[i], outputPath);
            }),
        );

        // Ensure both have audio
        const audioCheckedPaths = await Promise.all(
            preparedPaths.map(async (inputPath, _i) => {
                const outputPath = inputPath.replace(/\.mp4$/, "_audio.mp4");
                await ensureAudioStream(inputPath, outputPath, log);
                return outputPath;
            }),
        );

        // Concatenate videos
        await concatenateVideos(audioCheckedPaths, outputVideoPath);

        log.info("Prepend video creation finished successfully");
    } catch (error) {
        log.error("Error in Prepend video creation", {
            error,
        });
        throw error;
    }
}

/**
 * Re-encodes a video to a common resolution and quality settings.
 * @param inputPath - Path to the input video.
 * @param outputPath - Path where the re-encoded video will be saved.
 * @returns A promise that resolves when re-encoding is complete.
 */
function reencodeVideo(
    inputPath: string,
    outputPath: string,
    log = logger,
): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        ffmpeg(inputPath)
            .outputOptions([
                "-vf",
                `scale=${commonResolution.width}:${commonResolution.height}`,
                "-c:v",
                "libx264",
                "-crf",
                videoCRF.toString(),
                "-b:v",
                videoBitrate,
                "-preset",
                "medium",
                "-r",
                "30",
                "-c:a",
                "aac",
                "-b:a",
                audioBitrate,
                "-ac",
                "2",
                "-ar",
                "48000",
                "-strict",
                "experimental",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "faststart",
                "-loglevel",
                "debug",
            ])
            .on("end", () => {
                log.info("Re-encoding video finished successfully");
                resolve();
            })
            .on("error", (err) => {
                log.error("Error in re-encoding video", {
                    error: err,
                });
                reject(err);
            })
            .save(outputPath);
    });
}

/**
 * Concatenates multiple videos into one.
 * @param videoPaths - Array of paths to the input videos.
 * @param outputVideoPath - Path where the concatenated video will be saved.
 * @returns A promise that resolves when concatenation is complete.
 */
function concatenateVideos(
    videoPaths: string[],
    outputVideoPath: string,
    log = logger,
): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        const ffmpegCommand = ffmpeg();
        videoPaths.forEach((videoPath) => ffmpegCommand.input(videoPath));

        ffmpegCommand
            .complexFilter(generateConcatFilter(videoPaths.length))
            .outputOptions([
                "-map",
                "[v]",
                "-map",
                "[a]",
                "-c:v",
                "libx264",
                "-crf",
                videoCRF.toString(),
                "-b:v",
                videoBitrate,
                "-preset",
                "medium",
                "-c:a",
                "aac",
                "-b:a",
                audioBitrate,
                "-ac",
                "2",
                "-ar",
                "48000",
                "-strict",
                "experimental",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "faststart",
                "-loglevel",
                "debug",
            ])
            .on("end", () => {
                log.info("Concatenation finished successfully");
                resolve();
            })
            .on("error", (err) => {
                log.error("Error in concatenation", {
                    error: err,
                });
                reject(err);
            })
            .save(outputVideoPath);
    });
}

/**
 * Generates the FFmpeg concat filter string for a given number of videos.
 * @param numVideos - The number of videos to concatenate.
 * @returns The FFmpeg concat filter string.
 */
function generateConcatFilter(numVideos: number): string {
    let filterString = "";

    // Add input stream references and labels
    for (let i = 0; i < numVideos; i++) {
        filterString += `[${i}:v][${i}:a]`;
    }

    // Add concat filter
    filterString += `concat=n=${numVideos}:v=1:a=1[v][a]`;

    return filterString;
}

/**
 * Promisified version of ffprobe to get metadata of a video.
 *
 * @param filePath - Path to the video file.
 * @returns A promise that resolves with the video metadata.
 */
function getVideoMetadata(
    filePath: string,
    log = logger,
): Promise<ffmpeg.FfprobeData> {
    return new Promise((resolve, reject) => {
        ffmpeg.ffprobe(filePath, (err, metadata) => {
            if (err) {
                reject(err);
                return;
            }

            log.info("Video metadata fetched successfully", {
                metadata,
            });
            resolve(metadata);
        });
    });
}

async function ensureAudioStream(
    inputPath: string,
    outputPath: string,
    log = logger,
): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        ffmpeg.ffprobe(inputPath, (err, metadata) => {
            if (err) {
                return reject(err);
            }
            const hasAudio = metadata.streams.some(
                (s) => s.codec_type === "audio",
            );
            if (hasAudio) {
                // Just copy the file if it already has audio
                fs.copyFileSync(inputPath, outputPath);
                return resolve();
            }

            // Get video duration for proper audio synchronization
            const videoStream = metadata.streams.find(
                (s) => s.codec_type === "video",
            );
            const videoDuration =
                videoStream?.duration || metadata.format?.duration || 5;

            // Add silent audio with matching duration
            ffmpeg(inputPath)
                .input("anullsrc")
                .inputOptions([
                    "-f lavfi",
                    `-t ${videoDuration}`, // Duration matching the video
                ])
                .outputOptions([
                    "-c:v copy", // Copy video codec
                    "-c:a aac", // Use AAC for audio
                    "-shortest", // Match shortest stream
                ])
                .output(outputPath)
                .on("end", () => {
                    log.info(
                        `Added silent audio stream with duration ${videoDuration}s`,
                    );
                    resolve();
                })
                .on("error", (err: Error) => {
                    log.error("Error adding silent audio stream", {
                        error: err,
                    });
                    reject(err);
                })
                .run();
        });
    });
}

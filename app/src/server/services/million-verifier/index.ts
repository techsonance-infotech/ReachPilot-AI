import config from "@/server/config";
import { MilionVerifierEmailValidationResult } from "@/server/services/million-verifier/types";
import log from "@/server/utils/log";
import { splitIntoChunks } from "@/server/utils/array";
import axios from "axios";
import pLimit from "p-limit";
import { Agent as HttpAgent } from "http";
import { Agent as HttpsAgent } from "https";

const httpAgent = new HttpAgent({ keepAlive: true, maxSockets: 200 });
const httpsAgent = new HttpsAgent({ keepAlive: true, maxSockets: 200 });
const httpClient = axios.create({
    baseURL: "https://api.millionverifier.com/api/v3",
    params: { api: config.millionVerifier.API_KEY },
    timeout: 20000,
    httpAgent,
    httpsAgent,
});

// TODO: Add rate limits
// https://help.millionverifier.com/email-verification-api/real-time-api
export async function getEmailVerification(
    email: string,
    retryCount = 0,
): Promise<MilionVerifierEmailValidationResult> {
    const results = await getEmailVerifications([email], retryCount);
    return results[0];
}

export async function getEmailVerifications(
    emails: string[],
    retryCount = 0,
): Promise<MilionVerifierEmailValidationResult[]> {
    try {
        log.debug("Verifying emails", { emails });
        const emailChunks = splitIntoChunks(emails, 100);
        const allResults: MilionVerifierEmailValidationResult[] = [];
        for (const chunk of emailChunks) {
            const limit = pLimit(2);
            const results = await Promise.all(
                chunk.map((email) =>
                    limit(async () => {
                        const { data } =
                            await httpClient.get<MilionVerifierEmailValidationResult>(
                                "",
                                {
                                    params: { email, timeout: 10 },
                                },
                            );
                        return data;
                    }),
                ),
            );
            log.debug("Email verification results", {
                results: results.map((result) => ({
                    email: result.email,
                    result: result.result,
                })),
            });
            allResults.push(...results);
        }
        log.debug("Email verification results", {
            results: allResults.map((result) => ({
                email: result.email,
                result: result.result,
            })),
        });
        return allResults;
    } catch (error) {
        const toSafe = (err: unknown) => {
            if (axios.isAxiosError(err)) {
                return {
                    message: err.message,
                    code: err.code,
                    status: err.response?.status,
                    data: err.response?.data,
                    url: err.config?.url,
                    method: err.config?.method,
                    params: err.config?.params,
                };
            }
            if (err instanceof Error) {
                return { message: err.message, stack: err.stack };
            }
            return { error: String(err) };
        };
        if (error instanceof AggregateError) {
            error.errors.forEach((e, index) => {
                log.error(`Error nr. ${index + 1} verifying emails`, {
                    error: toSafe(e),
                    emails,
                });
            });
        } else {
            log.error("Error verifying emails", {
                error: toSafe(error),
                emails,
            });
        }
        if (retryCount < 3) {
            log.warn("Retrying email verification", {
                emails,
                retryCount,
            });
            return getEmailVerifications(emails, retryCount + 1);
        }
        log.error("Giving up on email verification", {
            emails,
            retryCount,
        });
        throw new Error("Couldn't validate emails");
    }
}

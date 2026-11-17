import config from "@/server/config";
import log from "@/server/utils/log";

export type DeanonymizeInput = {
    ip?: string | null;
    md5s?: string[];
    sha256s?: string[];
};

export type DeanonymizeResult = {
    success: boolean;
    email?: string | null;
    first_name?: string | null;
    last_name?: string | null;
    linkedin_url?: string | null;
    job_title?: string | null;
    company_name?: string | null;
    raw?: unknown;
};

export async function deanonymizeVisitor(
    input: DeanonymizeInput,
    abortSignal?: AbortSignal,
): Promise<DeanonymizeResult> {
    const API_KEY = config.identityMatrix.API_KEY;
    const BASE_URL = config.identityMatrix.URL;

    if (!API_KEY) {
        log.warn("IDENTITY_MATRIX_API_KEY not set; skipping deanonymization");
        return { success: false };
    }

    try {
        const url = `${BASE_URL.replace(/\/$/, "")}/lead/deanonymization`;
        const payload: Record<string, unknown> = {};
        if (input.ip) {
            payload.ip = input.ip;
        }
        if (input.md5s && input.md5s.length > 0) {
            payload.md5s = input.md5s.map((value) => ({ value }));
        }
        if (input.sha256s && input.sha256s.length > 0) {
            payload.sha256s = input.sha256s.map((value) => ({ value }));
        }

        const res = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${API_KEY}`,
            },
            body: JSON.stringify(payload),
            signal: abortSignal,
        });

        if (!res.ok) {
            const text = await res.text();
            log.warn("Identity Matrix deanonymization failed", {
                status: res.status,
                text,
            });
            return { success: false, raw: text };
        }

        const data = (await res.json()) as unknown;
        // The API doc is inconsistent; try common shapes
        // Expect one of: { success, lead: { email, ... } } or { email, ... }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const body: any = data;
        const lead = body?.lead ?? body;
        const email: string | undefined =
            lead?.email || lead?.email_personal || lead?.email_work;
        return {
            success: !!email,
            email: email ?? null,
            first_name: lead?.name_first ?? lead?.first_name ?? null,
            last_name: lead?.name_last ?? lead?.last_name ?? null,
            linkedin_url: lead?.linkedin_url ?? null,
            job_title: lead?.job_title ?? null,
            company_name: lead?.company?.name ?? lead?.company_name ?? null,
            raw: data,
        };
    } catch (error) {
        log.error("Error calling Identity Matrix", { error });
        return { success: false };
    }
}

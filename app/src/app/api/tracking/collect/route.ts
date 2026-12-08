import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { deanonymizeVisitor } from "@/server/services/identityMatrix";
import dayjs from "@/common/utils/dayjs";
import { deductCreditsForWorkspace } from "@/server/components/subscription-credits/credit-manager";
import { CreditType } from "@reachpilot-ai/db/src/types/knex";

// Define Json type to match Supabase expectations
type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

// Local insert types to avoid relying on generated types while migrations propagate
type WebVisitInsert = {
    workspace_id: string;
    tracking_pixel_id?: string | null;
    session_id?: string | null;
    domain?: string | null;
    path?: string | null;
    search?: string | null;
    referrer?: string | null;
    page_title?: string | null;
    user_agent?: string | null;
    timezone?: string | null;
    screen_size?: string | null;
    viewport_size?: string | null;
    scroll_depth?: number | null;
    idle_time?: number | null;
    click_events?: Json | null;
    mouse_path?: Json | null;
    utm?: Json | null;
    hem?: Json | null;
    form_data?: Json | null;
    time_on_page_secs?: number | null;
    remote_ip?: string | null;
    created_at?: string;
};

type VisitorContactInsert = {
    workspace_id: string;
    tracking_pixel_id: string;
    visitor_list_id: string;
    email: string;
    first_name?: string | null;
    last_name?: string | null;
    full_name?: string | null;
    linkedin_url?: string | null;
    created_at?: string;
};

type IncomingPayload = {
    data: {
        id?: string;
        sessionId?: string;
        domain?: string;
        path?: string;
        search?: string;
        dateVisit?: string;
        userAgent?: string;
        referrer?: string;
        pageTitle?: string;
        timezone?: string;
        screenSize?: string;
        viewportSize?: string;
        scrollDepth?: number;
        clickEvents?: unknown[];
        mousePath?: unknown[];
        idleTime?: number;
        language?: string;
        utmContent?: string | null;
        utmCampaign?: string | null;
        utmTerm?: string | null;
        utmMedium?: string | null;
        utmSource?: string | null;
        hem?: { source: string; value: string }[];
        formData?: Record<string, unknown> | null;
        timeOnPage?: string | number;
    };
};

function getClientIp(req: NextRequest): string | null {
    const hdr =
        req.headers.get("x-forwarded-for") ||
        req.headers.get("x-real-ip") ||
        null;
    if (!hdr) {
        return null;
    }
    const ip = hdr.split(",")[0].trim();
    return ip || null;
}

export async function POST(req: NextRequest) {
    const supabase = createSupabaseServiceClient();
    let payload: IncomingPayload | null = null;
    try {
        payload = (await req.json()) as IncomingPayload;
    } catch (_e) {
        return NextResponse.json({ error: "invalid json" }, { status: 400 });
    }

    const data = payload?.data;
    if (!data) {
        return NextResponse.json({ error: "missing data" }, { status: 400 });
    }

    // Determine pixel token from data.id or query param
    const url = new URL(req.url);
    const pixelToken = data.id || url.searchParams.get("pixelid") || null;
    if (!pixelToken) {
        return NextResponse.json(
            { error: "missing pixel id" },
            { status: 400 },
        );
    }

    // Lookup tracking pixel
    const { data: pixel, error: pixelError } = await supabase
        .from("tracking_pixels")
        .select(
            "id, workspace_id, allowed_domains, active, visitor_list_id, custom_domain_id",
        )
        .eq("token", pixelToken)
        .maybeSingle();

    if (pixelError || !pixel || pixel.active === false) {
        log.warn("invalid pixel", { pixelError, pixel });
        return NextResponse.json({ error: "invalid pixel" }, { status: 404 });
    }

    // Custom domain validation - ensure request comes from the custom domain (if specified)
    if (pixel.custom_domain_id) {
        const { data: customDomain } = await supabase
            .from("custom_domains")
            .select("domain, status")
            .eq("id", pixel.custom_domain_id)
            .maybeSingle();

        if (customDomain && customDomain.status === "active") {
            const requestHost = req.headers.get("host") || "";
            const customDomainHost = customDomain.domain;

            // Check if request is coming from the custom domain
            if (
                !requestHost.includes(customDomainHost) &&
                !requestHost.endsWith(customDomainHost)
            ) {
                log.warn("Request not from custom domain", {
                    requestHost,
                    customDomainHost,
                    pixelId: pixel.id,
                });
                return NextResponse.json(
                    { error: "invalid domain" },
                    { status: 403 },
                );
            }
        }
    }

    // Optional domain allowlist check
    if (pixel.allowed_domains && pixel.allowed_domains.length > 0) {
        const host = data.domain || "";
        const allowed = pixel.allowed_domains.some((d: string) =>
            host.endsWith(d.replace(/^\*\./, "")),
        );
        if (!allowed) {
            return NextResponse.json(
                { error: "domain not allowed" },
                { status: 403 },
            );
        }
    }

    // Store visit row
    const remoteIp = getClientIp(req);
    const utm = {
        utmContent: data.utmContent,
        utmCampaign: data.utmCampaign,
        utmTerm: data.utmTerm,
        utmMedium: data.utmMedium,
        utmSource: data.utmSource,
    };

    const visit: WebVisitInsert = {
        workspace_id: pixel.workspace_id,
        tracking_pixel_id: pixel.id,
        session_id: data.sessionId ?? null,
        domain: data.domain ?? null,
        path: data.path ?? null,
        search: data.search ?? null,
        referrer: data.referrer ?? null,
        page_title: data.pageTitle ?? null,
        user_agent: data.userAgent ?? null,
        timezone: data.timezone ?? null,
        screen_size: data.screenSize ?? null,
        viewport_size: data.viewportSize ?? null,
        scroll_depth: data.scrollDepth ?? null,
        idle_time: data.idleTime ?? null,
        click_events: (data.clickEvents as Json) ?? null,
        mouse_path: (data.mousePath as Json) ?? null,
        utm: utm as Json,
        hem: (data.hem as Json) ?? null,
        form_data: (data.formData as Json) ?? null,
        time_on_page_secs:
            typeof data.timeOnPage === "string"
                ? parseFloat(data.timeOnPage)
                : ((data.timeOnPage as number | null) ?? null),
        remote_ip: remoteIp,
    };
    const { error: visitError } = await supabase
        .from("web_visits")
        .insert([visit]);

    if (visitError) {
        log.warn("failed to insert web_visit", { error: visitError });
    }

    // Attempt deanonymization if we don't have an email yet
    const md5s: string[] = [];
    const sha256s: string[] = [];
    for (const item of data.hem || []) {
        const v = String(item.value || "");
        if (/^[a-f0-9]{32}$/i.test(v)) {
            md5s.push(v);
        } else if (/^[a-f0-9]{64}$/i.test(v)) {
            sha256s.push(v);
        }
    }

    let email: string | null = null;
    const maybeEmailFromForm = ((): string | null => {
        const v = data.formData as Record<string, unknown> | null;
        const e = (v?.email || v?.Email || v?.EMAIL) as string | undefined;
        return e || null;
    })();

    if (maybeEmailFromForm) {
        email = maybeEmailFromForm;
    } else {
        const result = await deanonymizeVisitor({
            ip: remoteIp,
            md5s: md5s.length ? md5s : undefined,
            sha256s: sha256s.length ? sha256s : undefined,
        });
        if (result.success && result.email) {
            email = result.email;

            // Deduct visitor reveal credits only when deanonymization is successful
            try {
                const deductionResult = await deductCreditsForWorkspace({
                    workspaceId: pixel.workspace_id,
                    creditType: CreditType.VisitorRevealCredits,
                    amount: 1,
                    description: `Visitor reveal for pixel ${pixel.id}`,
                });

                if (!deductionResult.success) {
                    log.warn("Failed to deduct visitor reveal credits", {
                        error: deductionResult.error,
                        pixelId: pixel.id,
                        workspaceId: pixel.workspace_id,
                    });
                } else {
                    log.info("Successfully deducted visitor reveal credits", {
                        pixelId: pixel.id,
                        workspaceId: pixel.workspace_id,
                    });
                }
            } catch (error) {
                log.error("Error deducting visitor reveal credits", {
                    error,
                    pixelId: pixel.id,
                    workspaceId: pixel.workspace_id,
                });
            }
        }
    }

    if (!email) {
        return NextResponse.json({ success: true });
    }

    // Upsert into visitor_contacts for the pixel's VISITOR list
    const vc: VisitorContactInsert = {
        workspace_id: pixel.workspace_id,
        tracking_pixel_id: pixel.id,
        visitor_list_id: pixel.visitor_list_id!,
        email,
        created_at: dayjs().toISOString(),
    };

    const { error: vcErr } = await supabase
        .from("visitor_contacts")
        .upsert([vc], {
            onConflict: "workspace_id,visitor_list_id,email",
        });
    if (vcErr) {
        log.warn("failed to upsert visitor_contact", { error: vcErr });
    }

    return NextResponse.json({ success: true });
}

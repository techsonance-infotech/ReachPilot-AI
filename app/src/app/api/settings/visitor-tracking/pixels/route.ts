import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/server/services/supabase";
import log from "@/server/utils/log";

export async function GET(req: NextRequest) {
    const supabase = await createSupabaseServerClient();
    const workspace = req.nextUrl.searchParams.get("workspace");
    if (!workspace) {
        return NextResponse.json(
            { error: "workspace required" },
            { status: 400 },
        );
    }

    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) {
        return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
        .from("tracking_pixels")
        .select(
            "id,name,token,allowed_domains,active,created_at,updated_at,visitor_list_id,custom_domain_id",
        )
        .eq("workspace_id", workspace)
        .order("created_at", { ascending: true });
    if (error) {
        log.error("Failed to list tracking_pixels", { error });
        return NextResponse.json({ error: "failed" }, { status: 500 });
    }
    return NextResponse.json({ pixels: data || [] });
}

export async function POST(req: NextRequest) {
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) {
        return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
        workspace_id: string;
        name: string;
        allowed_domains?: string[];
        custom_domain_id?: string;
    };
    if (!body?.workspace_id || !body?.name) {
        return NextResponse.json({ error: "invalid body" }, { status: 400 });
    }

    // Check if pixel already exists for this workspace
    const { data: existing, error: existErr } = await supabase
        .from("tracking_pixels")
        .select("id")
        .eq("workspace_id", body.workspace_id)
        .maybeSingle();
    if (existErr) {
        log.error("Failed to check existing tracking_pixel", {
            error: existErr,
        });
        return NextResponse.json({ error: "failed" }, { status: 500 });
    }
    if (existing) {
        return NextResponse.json(
            { error: "Only one tracking pixel allowed per workspace" },
            { status: 409 },
        );
    }

    // Check if workspace has active custom domains (optional)
    const { data: customDomains, error: customDomainsErr } = await supabase
        .from("custom_domains")
        .select("id, domain, status")
        .eq("workspace_id", body.workspace_id)
        .eq("status", "active");

    if (customDomainsErr) {
        log.error("Failed to check custom domains", {
            error: customDomainsErr,
        });
        return NextResponse.json({ error: "failed" }, { status: 500 });
    }

    // If custom_domain_id is provided, validate it
    if (body.custom_domain_id) {
        if (!customDomains || customDomains.length === 0) {
            return NextResponse.json(
                {
                    error: "No active custom domains found for this workspace.",
                    availableDomains: [],
                },
                { status: 400 },
            );
        }

        const selectedDomain = customDomains.find(
            (d) => d.id === body.custom_domain_id,
        );
        if (!selectedDomain) {
            return NextResponse.json(
                {
                    error: "Selected custom domain must be active and belong to this workspace.",
                    availableDomains: customDomains,
                },
                { status: 400 },
            );
        }
    }

    const { data: foundList, error: findListErr } = await supabase
        .from("lists")
        .select("id")
        .eq("workspace_id", body.workspace_id)
        .eq("type", "VISITOR")
        .maybeSingle();
    if (findListErr && findListErr.code !== "PGRST116") {
        log.error("Failed to check VISITOR list", { error: findListErr });
        return NextResponse.json({ error: "failed" }, { status: 500 });
    }

    let visitorListId = foundList?.id as string | undefined;
    if (!visitorListId) {
        const listRow = {
            workspace_id: body.workspace_id,
            name: "Website Visitors",
            type: "VISITOR" as const,
        };
        const { data: createdList, error: createListErr } = await supabase
            .from("lists")
            .insert([listRow])
            .select("id")
            .single();
        if (createListErr) {
            log.error("Failed to create VISITOR list", {
                error: createListErr,
            });
            return NextResponse.json({ error: "failed" }, { status: 500 });
        }
        visitorListId = createdList.id as string;
    }

    const { data, error } = await supabase
        .from("tracking_pixels")
        .insert({
            workspace_id: body.workspace_id,
            name: body.name,
            allowed_domains: body.allowed_domains ?? [],
            visitor_list_id: visitorListId!,
            custom_domain_id: body.custom_domain_id || null, // Custom domain is optional
        })
        .select("id, visitor_list_id, custom_domain_id")
        .single();
    if (error) {
        log.error("Failed to create tracking_pixel", { error, body });
        return NextResponse.json({ error: "failed" }, { status: 500 });
    }
    return NextResponse.json({
        success: true,
        id: data.id,
        visitor_list_id: data.visitor_list_id,
    });
}

export async function PUT(req: NextRequest) {
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) {
        return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
        id: string;
        name?: string;
        allowed_domains?: string[];
        custom_domain_id?: string | null;
    };

    if (!body?.id) {
        return NextResponse.json({ error: "invalid body" }, { status: 400 });
    }

    // Get the existing pixel to validate workspace access
    const { data: existingPixel, error: pixelErr } = await supabase
        .from("tracking_pixels")
        .select("id, workspace_id, name, allowed_domains, custom_domain_id")
        .eq("id", body.id)
        .maybeSingle();

    if (pixelErr || !existingPixel) {
        log.error("Failed to get tracking pixel", {
            error: pixelErr,
            id: body.id,
        });
        return NextResponse.json({ error: "Pixel not found" }, { status: 404 });
    }

    // Check if workspace has active custom domains (optional)
    const { data: customDomains, error: customDomainsErr } = await supabase
        .from("custom_domains")
        .select("id, domain, status")
        .eq("workspace_id", existingPixel.workspace_id)
        .eq("status", "active");

    if (customDomainsErr) {
        log.error("Failed to check custom domains", {
            error: customDomainsErr,
        });
        return NextResponse.json({ error: "failed" }, { status: 500 });
    }

    // If custom_domain_id is provided, validate it
    if (body.custom_domain_id) {
        if (!customDomains || customDomains.length === 0) {
            return NextResponse.json(
                {
                    error: "No active custom domains found for this workspace.",
                    availableDomains: [],
                },
                { status: 400 },
            );
        }

        const selectedDomain = customDomains.find(
            (d) => d.id === body.custom_domain_id,
        );
        if (!selectedDomain) {
            return NextResponse.json(
                {
                    error: "Selected custom domain must be active and belong to this workspace.",
                    availableDomains: customDomains,
                },
                { status: 400 },
            );
        }
    }

    // Update the pixel
    const updateData: {
        name?: string;
        allowed_domains?: string[];
        custom_domain_id?: string | null;
    } = {};

    if (body.name !== undefined) {
        updateData.name = body.name;
    }
    if (body.allowed_domains !== undefined) {
        updateData.allowed_domains = body.allowed_domains;
    }
    if (body.custom_domain_id !== undefined) {
        updateData.custom_domain_id = body.custom_domain_id;
    }

    const { data, error } = await supabase
        .from("tracking_pixels")
        .update(updateData)
        .eq("id", body.id)
        .select("id, name, allowed_domains, custom_domain_id")
        .single();

    if (error) {
        log.error("Failed to update tracking_pixel", { error, body });
        return NextResponse.json({ error: "failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true, pixel: data });
}

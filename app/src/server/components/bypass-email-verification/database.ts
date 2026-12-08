import { createSupabaseServiceClient } from "@/server/services/supabase";
import { Database } from "@reachpilot-ai/db";

type BypassEmailVerification =
    Database["public"]["Tables"]["bypass_email_verification"]["Row"];
type BypassEmailVerificationUpdate =
    Database["public"]["Tables"]["bypass_email_verification"]["Update"];

export async function getAllBypassEmails(): Promise<BypassEmailVerification[]> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("bypass_email_verification")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    return data || [];
}

export async function checkEmailInBypassList(email: string): Promise<boolean> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("bypass_email_verification")
        .select("id")
        .eq("email", email.toLowerCase())
        .single();

    if (error && error.code !== "PGRST116") {
        // PGRST116 is "not found"
        throw error;
    }

    return !!data;
}

export async function addBypassEmail(
    email: string,
    reason: string,
    createdBy: string,
): Promise<BypassEmailVerification> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("bypass_email_verification")
        .insert({
            email: email.toLowerCase(),
            reason,
            created_by: createdBy,
        })
        .select()
        .single();

    if (error) {
        throw error;
    }

    return data;
}

export async function updateBypassEmail(
    id: string,
    updates: Partial<BypassEmailVerificationUpdate>,
): Promise<BypassEmailVerification> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("bypass_email_verification")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

    if (error) {
        throw error;
    }

    return data;
}

export async function deleteBypassEmail(id: string): Promise<void> {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("bypass_email_verification")
        .delete()
        .eq("id", id);

    if (error) {
        throw error;
    }
}

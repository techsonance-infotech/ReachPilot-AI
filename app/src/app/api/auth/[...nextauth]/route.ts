import { TokenSetParameters } from "openid-client";
import { createSupabaseServerClient } from "@/server/services/supabase";
import NextAuth, { NextAuthOptions, User } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import AzureADProvider from "next-auth/providers/azure-ad";
import logger from "@/server/utils/log";
import { PostgresErrorCode } from "@/server/services/supabase/errors";
import { gmailDomainSettings } from "@/common/utils/domainSettings";
import SalesforceProvider from "next-auth/providers/salesforce";
import HubspotProvider from "next-auth/providers/hubspot";
import {
    syncCampaignMemberFields,
    upsertSalesforceAuth,
} from "@/server/services/salesforce";
import {
    saveHSError,
    syncContactProperties,
    upsertHubspotAuth,
} from "@/server/services/hubspot";
import { SFProfileParameters, SFTokenSetParameters } from "@/types";
import config from "@/server/config";
import {
    getMailboxByEmail,
    updateMailbox,
} from "@/server/components/mailboxes/database";
import { getWorkspace } from "@/server/components/workspaces/database";
import {
    HubspotAuthInsert,
    mailboxStatus,
    SalesforceAuthInsert,
} from "@reachpilot-ai/db";
import { encrypt } from "@/server/utils/crypto";

type ProfileResult = {
    sub: string;
    error: string;
    id: string;
    name: string;
    email: string;
    image: string;
    picture: string;
    preferred_username: string;
    user_id: string;
    full_name: string;
    user: string;
    avatar: string;
    hub_id: string;
    app_id: string;
    hub_domain: string;
};

async function saveGoogleAuthCreds(
    profile: ProfileResult,
    account: TokenSetParameters,
) {
    try {
        const supabase = await createSupabaseServerClient();

        const { data } = await supabase.auth.getUser();

        const { sub: id, name, email, picture: image } = profile;

        const baseData = { id, name, email, image };

        if (!data || !data.user || !data.user.email) {
            return { ...baseData, error: "Unauthorized" };
        }

        const workspace = await getWorkspace(
            data.user.app_metadata.current_workspace_id,
        );

        if (!workspace) {
            logger.error("No workspace found", {
                baseData,
            });
            return { ...baseData, error: "No workspace found" };
        }

        if (!account.access_token || !account.refresh_token) {
            logger.error("Couldn't obtain access tokens", {
                account,
                baseData,
            });
            return { ...baseData, error: "Couldn't obtain access tokens" };
        }

        const access_token = encrypt(account.access_token);
        const refresh_token = encrypt(account.refresh_token);

        const mailbox = await getMailboxByEmail(
            workspace.id,
            profile.email,
            true,
        );
        if (mailbox) {
            await updateMailbox({
                id: mailbox.id,
                workspace_id: workspace.id,
                access_token,
                refresh_token,
                status: mailboxStatus.Values.Connected,
                error: null,
                consecutive_error_count: 0,
                deleted_at: null,
            });

            return { ...baseData, error: undefined };
        }

        const { error } = await supabase.from("mailboxes").insert({
            workspace_id: workspace.id,
            email: profile.email,
            imap_host: gmailDomainSettings.imap.host,
            imap_port: gmailDomainSettings.imap.port,
            smtp_host: gmailDomainSettings.smtp.host,
            smtp_port: gmailDomainSettings.smtp.port,
            provider: "gmail_api",
            access_token,
            refresh_token,
        });

        if (error) {
            logger.error("Inserting mailbox for Google account failed", {
                error,
                account,
                baseData,
                profile,
            });

            if (error.code === PostgresErrorCode.UNIQUE_CONSTRAINT) {
                return {
                    ...baseData,
                    error: "That email is already in use in your workspace or some other workspace. Please use a different email address",
                };
            }
            return { ...baseData, error: "Failed to create mailbox" };
        }

        return { ...baseData, error: undefined };
    } catch (error) {
        logger.error("Google OAuth error", {
            error,
        });

        return {
            error: "An error has occurred while accessing your account. Please try again.",
        };
    }
}
async function saveOutlookAuthCreds(
    profile: ProfileResult,
    account: TokenSetParameters,
) {
    try {
        const supabase = await createSupabaseServerClient();

        const { data } = await supabase.auth.getUser();
        const { sub: id, name, email, picture: image } = profile;
        const baseData = { id, name, email, image };

        if (!data || !data.user) {
            return { ...baseData, error: "Invalid user input" };
        }

        const workspace = await getWorkspace(
            data.user.app_metadata.current_workspace_id,
        );

        if (!workspace) {
            return { ...baseData, error: "No workspace found" };
        }

        if (!account.access_token || !account.refresh_token) {
            logger.error("Couldn't obtain access tokens", {
                account,
                baseData,
            });
            return { ...baseData, error: "Couldn't obtain access tokens" };
        }

        const access_token = encrypt(account.access_token);
        const refresh_token = encrypt(account.refresh_token);

        const mailbox = await getMailboxByEmail(
            workspace.id,
            profile.email,
            true,
        );
        if (mailbox) {
            await updateMailbox({
                id: mailbox.id,
                workspace_id: workspace.id,
                access_token,
                refresh_token,
                status: mailboxStatus.Values.Connected,
                error: null,
                consecutive_error_count: 0,
                deleted_at: null,
            });

            return { ...baseData, error: undefined };
        }

        const { error } = await supabase.from("mailboxes").insert({
            workspace_id: workspace.id,
            email: profile.preferred_username,
            imap_host: "",
            imap_port: 0,
            smtp_host: "",
            smtp_port: 0,
            provider: "outlook_api",
            access_token,
            refresh_token,
        });

        if (error?.code === PostgresErrorCode.UNIQUE_CONSTRAINT) {
            return {
                ...baseData,
                error: "That email is already in use in your workspace or some other workspace. Please use a different email address",
            };
        }

        return { ...baseData, error: undefined };
    } catch (error) {
        logger.error("Outlook OAuth error", {
            error,
        });

        return {
            error: "An error has occurred while accessing your account. Please try again.",
        };
    }
}

const saveSalesforceAuthCreds = async (
    profile: SFProfileParameters,
    account: SFTokenSetParameters,
) => {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    const {
        sub: id,
        name,
        email,
        picture: image,
        user_id,
        user_type,
    } = profile;
    const baseData = { id, name, email, image };
    if (!data || !data.user) {
        return { ...baseData, error: "Invalid user input" };
    }

    if (
        !account ||
        !account.instance_url ||
        !account.access_token ||
        !account.refresh_token ||
        !("instance_url" in account) ||
        typeof account.instance_url !== "string"
    ) {
        return { ...baseData, error: "Couldn't obtain access tokens" };
    }

    const userData: SalesforceAuthInsert = {
        workspace_id: data.user.app_metadata.current_workspace_id,
        refresh_token: account.refresh_token,
        access_token: account.access_token,
        instance_url: account.instance_url,
        sf_user_id: user_id,
        sf_user_type: user_type,
        linkedin_url_field: "",
    };

    const { isSuccess } = await upsertSalesforceAuth(supabase, userData);

    if (isSuccess) {
        // sync campaign member fields whenever Salesforce is connected
        await syncCampaignMemberFields(
            data.user.app_metadata?.current_workspace_id,
        );
    }

    return { ...baseData, error: undefined };
};

async function saveHubspotAuthCreds(
    profile: ProfileResult,
    account: TokenSetParameters,
) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();

    const id = profile.id || profile.user_id; // Adjust this based on the actual field names
    const name = profile.name || profile.full_name; // Adjust this based on the actual field names
    const email = profile.user;

    const image = profile.picture || profile.avatar;

    const baseData = { id, name, email, image };
    if (!data || !data.user) {
        return { ...baseData, error: "Invalid user input" };
    }

    if (!account || !account.access_token || !account.refresh_token) {
        return { ...baseData, error: "Couldn't obtain access tokens" };
    }

    const userData: HubspotAuthInsert = {
        workspace_id: data.user.app_metadata.current_workspace_id,
        user_email: profile.user,
        refresh_token: account?.refresh_token,
        access_token: account?.access_token,
        hub_id: profile.hub_id,
        app_id: profile.app_id,
        hub_domain: profile.hub_domain,
    };
    const { opType, isSuccess } = await upsertHubspotAuth(supabase, userData);
    if (isSuccess && opType == "upsert") {
        // sync hs contacts fields
        await syncContactProperties(
            data.user.app_metadata.current_workspace_id,
            supabase,
        );
    }

    return { ...baseData, error: undefined };
}

const authOptions: NextAuthOptions = {
    // Configure one or more authentication providers
    providers: [
        GoogleProvider({
            clientId: config.google.GOOGLE_ID,
            clientSecret: config.google.SECRET,
            async profile(profile, tokens) {
                return (await saveGoogleAuthCreds(
                    profile,
                    tokens,
                )) as unknown as ProfileResult;
            },
            authorization: {
                params: {
                    scope: [
                        "openid",
                        "https://www.googleapis.com/auth/gmail.readonly",
                        "https://www.googleapis.com/auth/gmail.send",
                        "https://www.googleapis.com/auth/userinfo.email",
                    ].join(" "),
                    prompt: "consent",
                    access_type: "offline",
                    response_type: "code",
                },
            },
        }),
        AzureADProvider({
            clientId: config.azure.AD_CLIENT_ID,
            clientSecret: config.azure.AD_CLIENT_SECRET,
            tenantId: config.azure.AD_TENANT_ID,
            async profile(profile, tokens) {
                return (await saveOutlookAuthCreds(
                    profile,
                    tokens,
                )) as unknown as ProfileResult;
            },
            authorization: {
                params: {
                    scope: [
                        "openid",
                        "email",
                        "profile",
                        "offline_access",
                        "Mail.ReadWrite",
                        "Mail.Send",
                    ].join(" "),
                },
            },
            httpOptions: { timeout: 10000 },
        }),
        SalesforceProvider({
            clientId: config.salesforce.CLIENT_ID,
            clientSecret: config.salesforce.CLIENT_SECRET,
            wellKnown: `${config.salesforce.LOGIN_URL}/.well-known/openid-configuration`,
            idToken: true,
            authorization: {
                params: { scope: ["openid", "api", "refresh_token"].join(" ") },
            },
            userinfo: {
                async request({ provider, tokens, client }) {
                    //@ts-ignored
                    return await client.userinfo(tokens, {
                        //@ts-ignored
                        params: provider.userinfo?.params,
                    });
                },
            },
            async profile(profile, tokens) {
                return (await saveSalesforceAuthCreds(
                    profile,
                    tokens as SFTokenSetParameters,
                )) as unknown as ProfileResult;
            },
        }),
        HubspotProvider({
            clientId: config.hubspot.CLIENT_ID,
            clientSecret: config.hubspot.CLIENT_SECRET,
            authorization: {
                params: {
                    scope: [
                        "crm.schemas.contacts.write",
                        "oauth",
                        "crm.objects.leads.read",
                        "crm.objects.leads.write",
                        "tickets",
                        "crm.objects.contacts.write",
                        "e-commerce",
                        "crm.objects.marketing_events.read",
                        "crm.objects.marketing_events.write",
                        "crm.objects.companies.write",
                        "crm.lists.write",
                        "crm.objects.companies.read",
                        "crm.lists.read",
                        "crm.objects.deals.read",
                        "crm.schemas.contacts.read",
                        "crm.objects.deals.write",
                        "crm.objects.contacts.read",
                    ].join(" "),
                },
            },

            async profile(profile, tokens) {
                return saveHubspotAuthCreds(profile, tokens);
            },
        }),
        // ...add more providers here
    ],
    callbacks: {
        async signIn({ user, account }) {
            const { error } = user as User & { error: string }; // Defined by google provider profile callback
            if (error && account?.provider == "salesforce") {
                logger.error("Error signing in to Salesforce", {
                    error,
                    user,
                    account,
                });
                return "/settings/salesforceerror";
            }
            if (error && account?.provider == "hubspot") {
                saveHSError(error);
                logger.error("Error signing in to Hubspot", {
                    error,
                    user,
                    account,
                });
            }
            if (!error) {
                if (account?.provider == "salesforce") {
                    return "/settings/salesforce";
                } else if (account?.provider == "hubspot") {
                    return "/settings/hubspot";
                } else {
                    return "/dashboard";
                }
            }
            switch (account?.provider) {
                case "google":
                default:
                    return `/?error=${error}`; // This is where you set your error
            }
        },
        async redirect({ baseUrl }) {
            return baseUrl;
        },
        async session({ session }) {
            return session;
        },
        async jwt({ token }) {
            return token;
        },
    },
    pages: {
        signIn: "/signin",
        signOut: "/signin",
        error: "/signin",
    },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };

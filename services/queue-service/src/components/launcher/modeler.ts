import { EnrichedPerson } from "@/models/apollo";
import { ContactInsert } from "@reachpilot-ai/db";
import { findApproximateTimezone } from "@/utils/timezone/search";
import { validate as isUuid } from "uuid";

export type ApolloContactInsert = ContactInsert & {
    apollo_id: string;
};

export function transformApolloContactsToContacts(
    contacts: (Omit<EnrichedPerson, "email"> & {
        email?: string | null | undefined;
    })[],
): ApolloContactInsert[] {
    return contacts.map((contact) => {
        return transformApolloContactToContact(contact);
    });
}

export function transformApolloContactToContact(
    contact: Omit<EnrichedPerson, "email"> & {
        email?: string | null | undefined;
    },
): ApolloContactInsert {
    const timezone = findApproximateTimezone(
        [contact.country],
        [contact.state],
        [contact.city],
    );

    return {
        apollo_id:
            contact.id && isUuid(contact.id)
                ? contact.apollo_id || contact.id
                : contact.id,
        apollo_organization_id: contact.organization_id || undefined,
        apollo_account_id: contact.account_id || undefined,
        email: contact.email || undefined,
        first_name: contact.first_name || undefined,
        last_name: contact.last_name || undefined,
        name: contact.name || undefined,
        linkedin_url: contact.linkedin_url || undefined,
        title: contact.title || undefined,
        email_status: contact.email_status || undefined,
        photo_url: contact.photo_url || undefined,
        twitter_url: contact.twitter_url || undefined,
        github_url: contact.github_url || undefined,
        facebook_url: contact.facebook_url || undefined,
        extrapolated_email_confidence:
            contact.extrapolated_email_confidence || undefined,
        headline: contact.headline || undefined,
        employment_history: contact.employment_history || undefined,
        organization: contact.organization || undefined,
        account: contact.account || undefined,
        departments: contact.departments || undefined,
        subdepartments: contact.subdepartments || undefined,
        functions: contact.functions || undefined,
        seniority: contact.seniority || undefined,
        state: contact.state || undefined,
        city: contact.city || undefined,
        country: contact.country || undefined,
        timezone,
        website_url: contact.organization?.website_url || undefined,
        source: "apollo",
        source_id: contact.id || undefined,
        email_validated_at: contact.email_validated_at || undefined,
        email_validation_status: contact.email_validation_status || undefined,
        do_not_send_reason: contact.do_not_send_reason || undefined,
    };
}

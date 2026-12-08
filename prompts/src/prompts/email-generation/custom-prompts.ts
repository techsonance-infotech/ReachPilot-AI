import {
    CampaignRow,
    CampaignOffer,
    campaignType,
    EmailPromptsType,
    EmailPromptRow,
    isLinkedInCampaignType,
} from "@reachpilot-ai/db";

// Helper function to build freeform default prompts with proper narrative structure
function buildFreeformDefaultBodyPrompt(
    authorStylePrompt: string,
    campaign: Pick<
        CampaignRow,
        "type" | "freeform_context_description" | "freeform_sample_body"
    >,
): string {
    return `
INSTRUCTION:
- Rewrite the sample email in the style of ${authorStylePrompt}
- Transform the tone, structure, and presentation to match the author's style while maintaining all factual content.

CAMPAIGN CONTEXT: ${campaign.freeform_context_description || "No specific context provided"}

SAMPLE EMAIL TO REWRITE:
${campaign.freeform_sample_body || ""}

`;
}

// Helper function to build freeform default subject prompts with proper narrative structure
function buildFreeformDefaultSubjectPrompt(
    authorStylePrompt: string,
    campaign: Pick<
        CampaignRow,
        "type" | "freeform_context_description" | "freeform_sample_subject"
    >,
): string {
    return `INSTRUCTION:
- Rewrite the sample subject line in the style of ${authorStylePrompt}
- Transform the tone, structure, and presentation to match the author's style while maintaining all factual content.

CAMPAIGN CONTEXT: ${campaign.freeform_context_description || "No specific context provided"}

SAMPLE SUBJECT TO REWRITE: ${campaign.freeform_sample_subject || ""}

`;
}

// Helper function to build freeform LinkedIn prompts
export function buildFreeformLinkedInPrompt(
    campaign: Pick<
        CampaignRow,
        "freeform_context_description" | "freeform_sample_body"
    >,
    emailIndex: string,
    freeform_body_prompt: EmailPromptRow["freeform_body_prompt"],
): string {
    return `
INSTRUCTION: 
- Rewrite the sample LinkedIn message for a ${
        emailIndex === "send_email_1"
            ? "first LinkedIn outreach"
            : emailIndex === "send_email_2"
              ? "LinkedIn follow-up"
              : emailIndex === "send_email_3"
                ? "second LinkedIn follow-up"
                : "final LinkedIn message"
    } in the style of ${freeform_body_prompt}

- Transform the tone, structure, and presentation to match the author's style while maintaining all factual content.
- Keep it LinkedIn-appropriate: concise, conversational, and engaging

CAMPAIGN CONTEXT: ${campaign.freeform_context_description || ""}

SAMPLE MESSAGE TO REWRITE:
${campaign.freeform_sample_body || ""}

`;
}

// Simple prompt function for freeform campaigns with custom A/B tests
function getSimpleFreeformPrompt(
    customPrompt: string,
    campaign: Pick<
        CampaignRow,
        "type" | "freeform_context_description" | "freeform_sample_body"
    >,
    emailType: string,
): string {
    return `You are writing a ${emailType === "send_email_1" ? "first outreach" : emailType === "send_email_2" ? "follow-up" : emailType === "send_email_3" ? "second follow-up" : "final/breakup"} email for a freeform campaign.

CAMPAIGN CONTEXT: ${campaign.freeform_context_description || ""}

ORIGINAL SAMPLE EMAIL (USE AS YOUR PRIMARY SOURCE):
${campaign.freeform_sample_body || ""}

CUSTOM INSTRUCTIONS: ${customPrompt}

SIMPLE RULES:
1. Follow the CUSTOM INSTRUCTIONS exactly as written
2. Use the ORIGINAL SAMPLE EMAIL as your foundation - preserve ALL specific details (numbers, dates, quotes, company names, offers)
3. If AI research is provided and the custom instructions allow it, incorporate it naturally
4. Keep the same structure and flow as the sample email
5. DO NOT add complex formatting or extra instructions beyond what's specified in CUSTOM INSTRUCTIONS

Generate the email following these rules in this exact order of priority:
1. CUSTOM INSTRUCTIONS (highest priority)
2. Preserve sample email content
3. Use AI research only if it enhances the message`;
}

// A function to generate body prompt with event-specific details
export function getCustomBodyPrompt(
    promptBase: string,
    emailType: string,
    campaign: Pick<
        CampaignRow,
        "type" | "freeform_context_description" | "freeform_sample_body"
    >,
    offer: CampaignOffer,
    promptType: EmailPromptsType,
    freeform_body_prompt: EmailPromptRow["freeform_body_prompt"],
): string {
    if (
        isLinkedInCampaignType(campaign.type) &&
        campaign.freeform_context_description
    ) {
        return buildFreeformLinkedInPrompt(
            campaign,
            emailType,
            freeform_body_prompt,
        );
    }
    // For freeform campaigns with custom prompts, use the simple system
    if (campaign.freeform_context_description && promptType === "custom") {
        return getSimpleFreeformPrompt(promptBase, campaign, emailType);
    }

    if (
        campaign.freeform_context_description &&
        promptType === "default" &&
        freeform_body_prompt
    ) {
        return buildFreeformDefaultBodyPrompt(freeform_body_prompt, campaign);
    }

    let prompt = promptBase || "";

    if (campaign.type === "Event") {
        // Add event-specific instructions while keeping the email type intact
        prompt += `\n\nThis is a ${
            emailType === "send_email_1"
                ? "first outreach"
                : emailType === "send_email_2"
                  ? "follow-up"
                  : emailType === "send_email_3"
                    ? "second follow-up"
                    : "final/breakup"
        } email for an EVENT invitation.\n`;

        prompt += `Include the following event details in the email:`;

        if (offer.speaker_information) {
            // Include the list of speakers and their bios in the initial email
            if (emailType === "send_email_1") {
                prompt += `\n\n- SPEAKER INFORMATION (CRITICAL - MUST INCLUDE ALL SPEAKERS):
${offer.speaker_information}

MANDATORY REQUIREMENT: Your email MUST include EVERY SINGLE SPEAKER and their COMPLETE BIO in a BULLET POINT LIST format. 

Format requirement:
First, include a creative introduction sentence that introduces the speakers (create your own unique sentence, don't copy this example: "Our event features the following speakers:")

Then list ALL speakers in this format:
• Speaker 1 Name - FULL BIO AS PROVIDED (do not summarize)
• Speaker 2 Name - FULL BIO AS PROVIDED (do not summarize)
• Speaker 3 Name - FULL BIO AS PROVIDED (do not summarize)
...and so on for EVERY speaker

DO NOT skip any speakers or abbreviate their bios. DO NOT use phrases like "and others" or "among others." This is the MOST IMPORTANT content of the email. The email MUST be long enough to include ALL speaker information in full - length is not a concern.

THIS REQUIREMENT OVERRIDES ANY OTHER INSTRUCTION. If needed, make the email EXTRA LONG to fit all speakers and their complete bios.`;
            } else {
                prompt += `\n- Speaker Information: ${offer.speaker_information}
                
For this follow-up email, include a brief mention of the key speakers, but you don't need to list all their full bios as in the initial email.`;
            }
        }

        if (offer.event_location_and_timing) {
            prompt += `\n- Event Location and Timing: ${offer.event_location_and_timing}`;
        }

        if (offer.event_information) {
            prompt += `\n- Additional Event Details: ${offer.event_information}`;
        }

        // Add instructions to incorporate recipient challenges and event benefits
        prompt += `\n\nIMPORTANT: Address the recipient's challenges in the context of the event. Connect how attending this event can help solve their specific problems or pain points. Reference their challenges directly and position the event as a solution or learning opportunity.`;

        // Email-type specific instructions for events
        if (emailType === "send_email_1") {
            prompt += `\n\nFor this initial invitation email: 
1. Start with a brief introduction to the event (1-2 sentences)
2. INCLUDE A COMPLETE BULLET POINT LIST OF ALL SPEAKERS WITH THEIR FULL BIOS - this is the MOST CRITICAL PART and must not be omitted or abbreviated
3. Include event logistics (date, time, location) after the speaker list
4. Briefly mention how the event relates to recipient's challenges
5. End with a call to action

The email will be LONG due to including all speaker bios - this is EXPECTED and REQUIRED. Do not try to make it shorter by omitting speakers or shortening bios.`;
        } else if (emailType === "send_email_2") {
            prompt += `\n\nFor this follow-up email: Remind the recipient about the event details and emphasize any limited availability. Briefly mention key speakers (without full bios). Reinforce how the event directly addresses their challenges and the opportunity cost of not attending.`;
        } else if (emailType === "send_email_3") {
            prompt += `\n\nFor this second follow-up email: Create urgency about the approaching event date and any special benefits of attending. Highlight a specific pain point from their challenges and explain how a particular session or speaker at the event addresses this issue.`;
        } else {
            prompt += `\n\nFor this final email: Mention this is the last reminder and emphasize any last-minute registration opportunities. Make a final compelling connection between their most significant challenge and the unique value they'll miss by not attending.`;
        }

        // Remove word limit for event emails, especially the first one
        if (emailType === "send_email_1") {
            prompt += `\n\nThis email should be comprehensive and complete. DO NOT limit the length - include ALL speaker information in full detail. The email can be longer than usual (300-400 words) to accommodate all necessary information.`;
        } else {
            prompt += `\n\nMaintain the email format and flow that's appropriate for this type of email while emphasizing event details and relevance to their challenges.`;
        }
    }

    // For event emails, especially the first one, don't impose a word limit
    if (campaign.type === "Event" && emailType === "send_email_1") {
        return `CRITICAL INSTRUCTION: Write an email that MUST include a COMPLETE BULLET POINT LIST of EVERY SPEAKER with their FULL BIO. 

The email format should be:
1. Brief introduction (1-2 sentences)
2. CREATIVE SPEAKER INTRODUCTION SENTENCE (create your own unique sentence to introduce the speakers)
3. COMPLETE BULLET POINT LIST OF ALL SPEAKERS WITH FULL BIOS - formatted as:
   • Speaker Name 1 - Full bio exactly as provided
   • Speaker Name 2 - Full bio exactly as provided
   • (Continue for ALL speakers)
4. Event logistics
5. Brief relevance to recipient
6. Call to action

DO NOT OMIT ANY SPEAKERS. DO NOT ABBREVIATE ANY BIOS. Length is not a concern - the email MUST be long enough to include ALL speaker information.

${prompt}`;
    }

    return prompt;
}

// A function to generate subject prompt with event-specific details
// Simple subject prompt function for freeform campaigns with custom A/B tests
function getSimpleFreeformSubjectPrompt(
    customPrompt: string,
    campaign: Pick<
        CampaignRow,
        | "type"
        | "freeform_context_description"
        | "freeform_sample_body"
        | "freeform_sample_subject"
    >,
    emailType: string,
): string {
    return `You are creating a subject line for a ${emailType === "send_email_1" ? "first outreach" : emailType === "send_email_2" ? "follow-up" : emailType === "send_email_3" ? "second follow-up" : "final/breakup"} email in a freeform campaign.

CAMPAIGN CONTEXT: ${campaign.freeform_context_description || ""}

ORIGINAL SAMPLE SUBJECT: ${campaign.freeform_sample_subject || ""}

CUSTOM INSTRUCTIONS: ${customPrompt}

SIMPLE RULES:
1. Follow the CUSTOM INSTRUCTIONS exactly as written
2. Use the ORIGINAL SAMPLE SUBJECT as your foundation if provided
3. Keep it concise and compelling
4. Preserve any specific details mentioned in the custom instructions

Generate the subject line following the CUSTOM INSTRUCTIONS as the highest priority.`;
}

export function getCustomSubjectPrompt(
    promptBase: string,
    emailType: string,
    campaign: Pick<
        CampaignRow,
        | "type"
        | "freeform_context_description"
        | "freeform_sample_body"
        | "freeform_sample_subject"
    >,
    offer: CampaignOffer,
    promptType: EmailPromptsType,
    freeform_subject_prompt?: EmailPromptRow["freeform_subject_prompt"],
): string {
    // For freeform campaigns with custom prompts, use the simple system
    if (campaign.freeform_context_description && promptType === "custom") {
        return getSimpleFreeformSubjectPrompt(promptBase, campaign, emailType);
    }

    // For freeform campaigns with default prompts, use the new structured approach
    if (
        campaign.freeform_context_description &&
        promptType === "default" &&
        freeform_subject_prompt
    ) {
        return buildFreeformDefaultSubjectPrompt(
            freeform_subject_prompt,
            campaign,
        );
    }

    if (campaign.type === campaignType.Values.Event) {
        let prompt = promptBase || "";

        // Define arrays of subject line templates for each email type
        const initialSubjects = [
            "Invitation: [Specific Event Name] - [Key Value Proposition]",
            "Join Us: [Event Theme] Summit on [Date/Month]",
            "[Recipient Industry] Leaders: You're Invited to [Event Name]",
            "Exclusive Access: [Specific Event Feature] at [Event Name]",
            "[Notable Speaker Name] to Present at [Event Name] - Join Us",
            "Transform Your [Business Area] at [Event Name] This [Month]",
            "[Key Benefit]: [Event Name] Registration Now Open",
            "You're Invited: [Event Name] - [Compelling Reason to Attend]",
            "[Specific Industry Challenge]? Solutions at [Event Name]",
            "[Number] Industry Leaders Gathering at [Event Name] - Join Them",
            "Secure Your Spot: [Event Name] - [Key Benefit]",
            "Invitation to [Event Name]: [Speaker] Sharing Insights",
            "Special Opportunity: [Event Name] for [Industry] Leaders",
            "Register Now: [Event Name] - [Compelling Feature]",
            "Exclusive Preview: [Event Name] on [Date]",
        ];

        const followUpSubjects = [
            "Reminder: [Event Name] Registration Closing Soon",
            "[X] Days Left: Secure Your Spot at [Event Name]",
            "Don't Miss [Specific Speaker/Feature] at [Event Name]",
            "Your [Event Name] Registration Status: Pending",
            "Quick Follow-up: [Event Name] on [Specific Date]",
            "Limited Seating Remains for [Event Name]",
            "Still Considering [Event Name]? [Key Benefit] Awaits",
            "Last Week for Early Registration: [Event Name]",
            "[Specific Attendee Benefit] - Still Available at [Event Name]",
            "Just Checking: Will You Join Us at [Event Name]?",
            "Quick Question about [Event Name] Registration",
            "Spaces Filling Fast: [Event Name] Update",
            "Follow-up: [Event Name] - [Special Benefit] Still Available",
            "Did You See? [Event Name] Features [Notable Speaker]",
            "Reserve Your Spot: [Event Name] - [Days] Left",
        ];

        const urgentSubjects = [
            "Urgent: [Event Name] Registration Closes Tomorrow",
            "Last 48 Hours: [Event Name] Registration",
            "Final Reminder: [Key Benefit] at [Event Name]",
            "Last Chance to Hear [Speaker Name] at [Event Name]",
            "Missing [Event Name] = Missing [Specific Opportunity]",
            "Only [X] Spots Left for [Event Name]",
            "Time-Sensitive: Your [Event Name] Invitation",
            "[Event Name]: Registration List Finalizing Today",
            "Final Call: [Event Name] on [Specific Date]",
            "48-Hour Deadline: Confirm for [Event Name]",
            "Almost Full: [Event Name] Last Call",
            "Urgent Update: [Event Name] Registration Closing",
            "Don't Miss Out: [Event Name] Closing Soon",
            "Time is Running Out: [Event Name] - [Benefit]",
            "Last Few Seats: [Event Name] on [Date]",
        ];

        const finalSubjects = [
            "Final Notice: [Event Name] Registration Closes Today",
            "Last Call: Join Us at [Event Name] Tomorrow",
            "Registration Ending: [Event Name] Final Notice",
            "Today Only: Last Chance for [Event Name]",
            "Closing Soon: [Event Name] Registration",
            "Hours Left: [Event Name] Registration",
            "Final Opportunity: [Key Benefit] at [Event Name]",
            "[Event Name]: Doors Close at [Specific Time] Today",
            "Your Last Invitation: [Event Name] Tomorrow",
            "[Recipient Name], Last Chance to Attend [Event Name]",
            "Today is the Deadline: [Event Name] Registration",
            "Last Chance: [Event Name] - [Key Benefit]",
            "Final Hours: Register for [Event Name]",
            "Closing Registration: [Event Name] Today",
            "One Last Chance: Join [Event Name]",
        ];

        // Select template array based on email type
        let templates = initialSubjects;
        if (emailType === "send_email_2") {
            templates = followUpSubjects;
        } else if (emailType === "send_email_3") {
            templates = urgentSubjects;
        } else if (emailType === "send_email_4") {
            templates = finalSubjects;
        }

        // Generate a deterministic but varying index based on timestamp
        // This creates the appearance of randomness while still being consistent within a short timeframe
        const now = new Date();
        const timeBasedIndex =
            (now.getSeconds() + now.getMilliseconds()) % templates.length;

        // Select a template using the time-based index
        const selectedTemplate = templates[timeBasedIndex];

        // Add event-specific context for customization
        prompt += `\n\nThis is a subject line for a ${
            emailType === "send_email_1"
                ? "first outreach"
                : emailType === "send_email_2"
                  ? "follow-up"
                  : emailType === "send_email_3"
                    ? "second follow-up"
                    : "final/breakup"
        } email for an EVENT invitation.\n`;

        prompt += `\n\nHere is the event information: ${offer.event_information}`;

        if (offer.event_location_and_timing) {
            prompt += `\n\nEvent timing and location: ${offer.event_location_and_timing}`;
        }

        if (offer.speaker_information) {
            prompt += `\n\nSpeaker information: ${offer.speaker_information}`;
        }

        // Provide the selected template with instructions
        prompt += `\n\nI have selected the following subject line template for you to customize:\n\n"${selectedTemplate}"\n\nIMPORTANT INSTRUCTIONS:\n1. Use ONLY this template - do not choose a different one.\n2. Replace ALL placeholder text [like this] with ACTUAL information from the event description.\n3. Be SPECIFIC - use actual speaker names, dates, locations, and benefits from the event information.\n4. The final subject line should be concise (5-9 words) and compelling.\n5. Do NOT include any brackets [] in your final subject line.\n6. Do NOT use the template verbatim - customize it with specific details.`;

        return prompt;
    }

    return promptBase;
}

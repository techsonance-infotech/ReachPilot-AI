// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require("fs");

// Variables
const workspaceId = "b09a2b09-dd53-4a2f-b2b9-5dbc748fba88"; // Hardcoded workspace ID
const campaignIds = [
    "41b50967-1284-46f1-9188-92e19431b49c",
    "7a41fabc-04ce-4b47-9866-cccdb013631a",
    "89edd854-2dd3-4f5e-b0d6-aba0e0a0db84",
    "5a711019-e01a-4d78-80cd-e69f3ef777b0",
    "b74134d5-0402-4415-86f4-7cec2eb2ae8e",
]; // Random campaign IDs to choose from
const mailboxIds = [
    "bc22fc86-949d-4de5-83a2-d32dce0071d2",
    "abb28e38-8458-456b-8277-453e32f4351c",
]; // Random mailbox IDs to choose from

const statuses = [
    "Scheduled",
    "Scheduled",
    "Scheduled",
    "Scheduled",
    "Scheduled", // High weight for Scheduled
    "Sent",
    "Sent",
    "Sent", // High weight for Sent
    "Cancelled",
    "Cancelled",
    "Bounced",
    "Received", // Low weight for Bounced and Received and Cancelled
];
const mailboxEmails = [
    "reachpilottesting@outlook.com",
    "reachpilottesting2@outlook.com",
];
const contactEmails = Array.from(
    { length: 50 },
    (_, i) => `contact${i + 1}@email.com`,
);
const contactIds = Array.from(
    { length: 50 },
    (_, i) =>
        `00000000-0000-0000-0000-0000000000${String(i + 1).padStart(2, "0")}`,
);

// Helper functions
function getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomDateInPastYear() {
    const today = new Date();
    const pastYear = new Date(
        today.getFullYear() - 1,
        today.getMonth(),
        today.getDate(),
    );
    return new Date(
        pastYear.getTime() +
            Math.random() * (today.getTime() - pastYear.getTime()),
    );
}

function getRandomDateInFuture() {
    const start = new Date();
    const end = new Date(new Date().getFullYear() + 1, 0, 1);
    return new Date(
        start.getTime() + Math.random() * (end.getTime() - start.getTime()),
    );
}

function getRandomPastDate() {
    const start = new Date(new Date().getFullYear() - 1, 0, 1); // In the past year
    const end = new Date();
    return new Date(
        start.getTime() + Math.random() * (end.getTime() - start.getTime()),
    );
}

function getSentimentsForStatus(status, receiveTextBody) {
    switch (status) {
        case "Sent": {
            const baseSentiments = ["Scheduled", "Sent"];

            if (Math.random() < 0.3) {
                baseSentiments.push("Clicked");
            }
            if (Math.random() < 0.3) {
                baseSentiments.push("Opened");
            }

            return baseSentiments;
        }
        case "Received": {
            const baseSentiments = ["Replied"];

            // Randomly add 'Clicked' or 'Opened' or both
            // Check the receiveTextBody for specific sentiments
            if (
                receiveTextBody.includes("No thanks") ||
                receiveTextBody.includes("Not interested")
            ) {
                baseSentiments.push("Negative");
            } else if (
                receiveTextBody.includes("Unsubscribe") ||
                receiveTextBody.includes("Don't ever message me again")
            ) {
                baseSentiments.push("Unsubscribed");
            } else if (
                receiveTextBody.includes(
                    "I'm really interested in your product",
                )
            ) {
                baseSentiments.push("Positive");
            } else if (receiveTextBody.includes("I'm not sure")) {
                baseSentiments.push("Neutral");
            } else if (
                receiveTextBody.includes("The email could not be delivered")
            ) {
                baseSentiments.push("Bounced");
            } else if (receiveTextBody.includes("I'm out of office")) {
                baseSentiments.push("Out of office");
            }
            return [...new Set(baseSentiments)]; // Ensure no duplicates
        }
        case "Scheduled":
            return ["Scheduled"];
        case "Bounced":
            return ["Bounced", "Sent"];
        case "Cancelled":
            return [];
        default:
            return [];
    }
}

const sendSubjects = [
    "Discover ReachPilot AI Features",
    "ReachPilot AI for Effective Campaigns",
    "Getting Started with ReachPilot AI",
    "ReachPilot AI: Your Email Companion",
    "Tips for Using ReachPilot AI",
    "ReachPilot AI: Simplifying Email Tasks",
    "Maximize Your ReachPilot AI Experience",
    "ReachPilot AI Insights for Better Results",
    "Navigating ReachPilot AI's Interface",
    "ReachPilot AI: A Guide to Success",
];

const sendHtmlBodies = [
    '<p>Hi,</p><p>I\'m Jane from ReachPilot AI. I came across New You Medical Center and thought about the challenges you might be facing with lead generation, especially in such a competitive space.</p><p>With ReachPilot-AI, you can launch multi-channel campaigns that engage real leads with personalized outreach. For example, a marketing manager recently automated her email and LinkedIn outreach for a product launch, allowing her to focus on strategy instead of manual tasks.</p><p>I\'d love to hear your thoughts on how we can support your goals!</p><br>Jane Doe<br>SDR, ReachPilot-AI<br>LinkedIn: https://www.linkedin.com/in/jane-doe-123<br>Website: https://reachpilot.ai<br>Book a Meeting: https://calendly.com/jane-doe-reachpilot/30-min<div style="color: #888888; font-size: 14px;">Address: San Mateo, CA</div><div style="color: #888888; margin-top: 16px; font-size: 12px;">If you\'re not interested, reply with the words "No dice" and we\'ll no longer email you.</div>',
    "<p>Hi,</p><p>I'm Jane from ReachPilot AI. I see that managing quality leads can be a challenge for you and your team at Entradium, especially in the competitive event ticketing space.</p><p>With our AI-driven platform, you can automate your outreach and effortlessly create multi-channel campaigns to engage real leads from our vast database. For instance, a marketing manager recently launched a campaign targeting potential clients for a product launch, automating personalized emails and follow-ups—all while focusing on strategy rather than manual tasks.</p><p>What do you think? I'd love to hear your thoughts!</p><br>Jane Doe<br>SDR, ReachPilot-AI<br>LinkedIn: https://www.linkedin.com/in/jane-doe-123<br>Website: https://reachpilot.ai<br>Book a Meeting: https://calendly.com/jane-doe-reachpilot/30-min<div style='color: #888888; font-size: 14px;'>Address: San Mateo, CA</div><div style='color: #888888; margin-top: 16px; font-size: 12px;'>If you're not interested, reply with the words 'No dice' and we'll no longer email you.</div>",
    "<p>Hey,</p><p>I'm Jane from ReachPilot-AI, and I totally get how challenging it can be to manage low lead conversion rates while trying to pinpoint potential customers. Our AI-driven platform could be just what you need!</p><p>For example, imagine a marketing manager launching a campaign for a new product launch—she can automate personalized emails, schedule LinkedIn requests, and set up follow-up calls, all while keeping track of engagement metrics. It's all about making your outreach smoother and more effective.</p><p>If you're curious to see how it works, why not check it out? </p><p><a href='https://reachpilot.ai/start-trial'>Start Your Free Trial</a></p><p>Looking forward to chatting!</p><br>Jane Doe<br>SDR, ReachPilot-AI<br>LinkedIn: https://www.linkedin.com/in/jane-doe-123<br>Website: https://reachpilot.ai<br>Book a Meeting: https://calendly.com/jane-doe-reachpilot/30-min<div style='color: #888888; font-size: 14px;'>Address: San Mateo, CA</div><div style='color: #888888; margin-top: 16px; font-size: 12px;'>If you're not interested, reply with the words 'No dice' and we'll no longer email you.</div>",
];

const sendTextBodies = [
    "Hi,\nI'm Jane from ReachPilot AI. I came across New You Medical Center and thought about the challenges you might be facing with lead generation, especially in such a competitive space.\nWith ReachPilot-AI, you can launch multi-channel campaigns that engage real leads with personalized outreach. For example, a marketing manager recently automated her email and LinkedIn outreach for a product launch, allowing her to focus on strategy instead of manual tasks.\nI'd love to hear your thoughts on how we can support your goals!\n\nJane Doe\nSDR, ReachPilot-AI\nLinkedIn: https://www.linkedin.com/in/jane-doe-123\nWebsite: https://reachpilot.ai\nBook a Meeting: https://calendly.com/jane-doe-reachpilot/30-min\n\nAddress: San Mateo, CA\n\nIf you're not interested, reply with the words \"No dice\" and we'll no longer email you.",
    "Hi,\nI'm Jane from ReachPilot AI. I see that managing quality leads can be a challenge for you and your team at Entradium, especially in the competitive event ticketing space.\nWith our AI-driven platform, you can automate your outreach and effortlessly create multi-channel campaigns to engage real leads from our vast database. For instance, a marketing manager recently launched a campaign targeting potential clients for a product launch, automating personalized emails and follow-ups—all while focusing on strategy rather than manual tasks.\nWhat do you think? I'd love to hear your thoughts!\n\nJane Doe\nSDR, ReachPilot-AI\nLinkedIn: https://www.linkedin.com/in/jane-doe-123\nWebsite: https://reachpilot.ai\nBook a Meeting: https://calendly.com/jane-doe-reachpilot/30-min\n\nAddress: San Mateo, CA\n\nIf you're not interested, reply with the words 'No dice' and we'll no longer email you.",
    "Hey,\nI'm Jane from ReachPilot-AI, and I totally get how challenging it can be to manage low lead conversion rates while trying to pinpoint potential customers. Our AI-driven platform could be just what you need!\nFor example, imagine a marketing manager launching a campaign for a new product launch—she can automate personalized emails, schedule LinkedIn requests, and set up follow-up calls, all while keeping track of engagement metrics. It's all about making your outreach smoother and more effective.\nIf you're curious to see how it works, why not check it out? \n\nStart Your Free Trial\n\nLooking forward to chatting!\n\nJane Doe\nSDR, ReachPilot-AI\nLinkedIn: https://www.linkedin.com/in/jane-doe-123\nWebsite: https://reachpilot.ai\nBook a Meeting: https://calendly.com/jane-doe-reachpilot/30-min\n\nAddress: San Mateo, CA\n\nIf you're not interested, reply with the words 'No dice' and we'll no longer email you.",
];

const receiveSubjects = [
    "Re: Discover ReachPilot AI Features",
    "Re: ReachPilot AI for Effective Campaigns",
    "Re: Getting Started with ReachPilot AI",
    "Re: ReachPilot AI: Your Email Companion",
    "Re: Tips for Using ReachPilot AI",
    "Re: ReachPilot AI: Simplifying Email Tasks",
    "Re: Maximize Your ReachPilot AI Experience",
    "Re: ReachPilot AI Insights for Better Results",
    "Re: Navigating ReachPilot AI's Interface",
];

const receiveTextBodies = [
    "Don't ever message me again",
    "Unsubscribe",
    "No thanks",
    "Not interested",
    "I'm really interested in your product\nWhen can we talk?",
    "I'm not sure",
    "The email could not be delivered",
    "I'm out of office",
];

// TODO: Update the payloads
function generateEmailActivityEvents(status, sentAt, send_at) {
    const events = [];
    const timestamp = new Date(sentAt);
    const sendAt = new Date(send_at);

    events.push({
        type: "Schedule",
        payload: { sendAt },
        timestamp: sendAt.toISOString(),
    });
    if (status === "Sent") {
        events.push({
            type: "Schedule",
            payload: { sendAt },
            timestamp: timestamp.toISOString(),
        });
        timestamp.setDate(timestamp.getDate() + 1); // 1 day later
        events.push({
            type: "Send",
            payload: {},
            timestamp: timestamp.toISOString(),
        });

        // 30% chance to add 'Reply'
        if (Math.random() < 0.3) {
            // Add 'Open' if 'Reply' is added
            events.push({
                type: "Open",
                payload: {},
                timestamp: timestamp.toISOString(),
            });

            // 50% chance for 'LinkClick' if 'Open' is added
            if (Math.random() < 0.5) {
                events.push({
                    type: "LinkClick",
                    payload: {},
                    timestamp: timestamp.toISOString(),
                });
            }

            // Add a random date within the next 100 days
            timestamp.setDate(
                timestamp.getDate() + Math.floor(Math.random() * 100) + 1,
            );
            events.push({
                type: "Reply",
                payload: {},
                timestamp: timestamp.toISOString(),
            });

            // 50% chance to add 'Unsubscribe' if 'Reply' is added
            if (Math.random() < 0.5) {
                events.push({
                    type: "Unsubscribe",
                    payload: { method: "Reply" },
                    timestamp: timestamp.toISOString(),
                });
            }
        }
    } else if (status === "Bounced") {
        timestamp.setDate(timestamp.getDate() + 1); // 1 day later
        events.push({
            type: "Send",
            payload: {},
            timestamp: timestamp.toISOString(),
        });
        timestamp.setMinutes(timestamp.getMinutes() + 1); // 1 minute later
        events.push({
            type: "Bounced",
            payload: { bounceResult: {} },
            timestamp: timestamp.toISOString(),
        });
    }

    return events;
}

function generateSQLRows(n) {
    let rows = [];

    for (let i = 0; i < n; i++) {
        const campaignId = getRandomElement(campaignIds);
        const mailboxId = getRandomElement(mailboxIds);
        const status = getRandomElement(statuses);
        const sequenceNumber =
            status === "Received" ? null : Math.floor(Math.random() * 4) + 1;
        let sendAt = null;
        let sentAt = null;
        let receivedAt = null;

        // Handle the date fields based on status
        if (status === "Scheduled" || status === "Cancelled") {
            sendAt = getRandomDateInFuture();
        } else if (status === "Sent" || status === "Bounced") {
            sendAt = getRandomDateInPastYear();
            sentAt = new Date(sendAt.getTime() + 60000); // Sent at is 1 min after send_at
        } else if (status === "Received") {
            receivedAt = getRandomDateInPastYear();
        }

        // Random email data
        let fromEmail, toEmail, subject, bodyText, bodyHtml;

        let contactId, contactEmail;
        if (
            status === "Sent" ||
            status === "Bounced" ||
            status === "Scheduled" ||
            status === "Cancelled"
        ) {
            fromEmail = getRandomElement(mailboxEmails);
            toEmail = getRandomElement(contactEmails);
            subject = getRandomElement(sendSubjects);
            const index = Math.floor(Math.random() * sendTextBodies.length); // Get a random index
            bodyText = sendTextBodies[index]; // Use the same index for bodyText
            bodyHtml = sendHtmlBodies[index]; // Use the same index for bodyHtml
        } else if (status === "Received") {
            const contactIndex = Math.floor(Math.random() * contactIds.length);
            contactId = contactIds[contactIndex];
            contactEmail = contactEmails[contactIndex];

            const body = getRandomElement(receiveTextBodies);
            fromEmail = contactEmail;
            toEmail = getRandomElement(mailboxEmails);
            subject = getRandomElement(receiveSubjects);
            bodyText = body;
            bodyHtml = body;
        }

        // Random created_at and updated_at dates
        const createdAt = getRandomPastDate();
        const updatedAt = getRandomPastDate();

        // Get sentiments based on status
        const sentiments = getSentimentsForStatus(status, bodyText);

        const id = `00000000-0000-0000-0000-${String(i + 1).padStart(12, "0")}`;
        const query = `INSERT INTO public.emails(id,contact_id,campaign_id,mailbox_id,parent_email_id,sequence_number,status,from_email,to_email,subject,body_text,body_html,send_at,sent_at,received_at,created_at,updated_at,workspace_id,sentiments) VALUES('${id}',${contactId ? `'${contactId}'` : "null"},'${campaignId}','${mailboxId}',null,${sequenceNumber ? sequenceNumber : "null"},'${status}','${fromEmail}',ARRAY['${toEmail}'],'${subject.replace(/'/g, "''")}','${bodyText.replace(/'/g, "''")}','${bodyHtml.replace(/'/g, "''")}',${sendAt ? `'${sendAt.toISOString()}'` : "null"},${sentAt ? `'${sentAt.toISOString()}'` : "null"},${receivedAt ? `'${receivedAt.toISOString()}'` : "null"},'${createdAt.toISOString()}','${updatedAt.toISOString()}','${workspaceId}',ARRAY[${sentiments.map((s) => `'${s}'`).join(",")}]::text[]);`;
        rows.push(query);

        if (status !== "Received") {
            const emailActivityEvents = generateEmailActivityEvents(
                status,
                sentAt,
                sendAt,
            );
            emailActivityEvents.forEach((event) => {
                const query = `INSERT INTO public.email_activity_events(email_id,type,payload,timestamp) VALUES('${id}','${event.type}','${JSON.stringify(event.payload)}','${event.timestamp}');`;
                rows.push(query);
            });
        }
    }

    return rows;
}

// Generate SQL for n rows
const numRows = 500; // Number of rows to generate
const sqlQueries = generateSQLRows(numRows);
fs.writeFileSync("output.sql", sqlQueries.join("\n"));

import { describe, test } from "vitest";
import EmailReplyParser from "email-reply-parser";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import {
    EmailSentimentFromLLM,
    emailSentimentFromLLM,
} from "../../src/models/llm";
import { getEmailSentimentPrompt } from "@reachpilot-ai/prompts";
import model from "../../src/services/llm/openai";
import { responseType } from "@reachpilot-ai/db";

export async function getEmailSentiment(
    email: string,
): Promise<EmailSentimentFromLLM> {
    if (email.trim() === "") {
        return {
            email_sentiment: "negative_not_interested",
            out_of_office_until: null,
            matched_pattern: null,
            is_repetitive: false,
        };
    }

    if (email.toLowerCase().includes("no dice")) {
        return {
            email_sentiment: "unsubscribe",
            out_of_office_until: null,
            matched_pattern: null,
            is_repetitive: false,
        };
    }

    const chat = model(0);

    const llm = chat.withStructuredOutput(emailSentimentFromLLM, {
        name: "email_sentiment",
        method: "json_schema",
        strict: true,
    });
    const prompt = ChatPromptTemplate.fromMessages(getEmailSentimentPrompt);
    const data = {
        body_text: email,
        current_date: new Date().toDateString(),
        thread_context: [],
        patterns_to_match: "",
    };

    const sentiment = await prompt.pipe(llm).invoke(data);

    return sentiment as EmailSentimentFromLLM;
}

// Tests for parsing email sentiments (Positive, Negative, Neutral, Unsubscribe, OOO, Bounced)
describe("sentiment", () => {
    test.concurrent(
        "getEmailSentiment unsubscribe 1",
        async ({ expect, task }) => {
            const email = `Hi Raja,

Thanks for reaching out. Where do you currently buy your data from? Are you
open for data partnerships?

Would you like to opt out?
<https://contactout.salesloftlinks.com/t/104765/opt_out/3bea623a-a0b2-4df7-916c-490e4ad66560>

On Mon, Sep 2, 2024 at 8:37 AM <raja@reachpilot.ai> wrote:

> Hi Ekrem,
>
> I'm Raja Rao, CEO at reachpilot.ai.
>
> At ContactOut, leading a sales team means you need efficient tools.
>
> Our AI-driven outreach automation personalizes emails and handles
> responses, freeing your team for critical tasks.
>
> Curious if this could fit ContactOut's needs?
>
> Regards, Raja Rao DV, CEO https://www.linkedin.com/in/rajaraodv
> https://reachpilot.ai
> Unsubscribe
> <https://xkme9jg7eu.us-west-2.awsapprunner.com/t/[JWT_TOKEN_REMOVED]>



-- 

Ekrem K.

Manager/Partner, ContactOut <https://contactout.com/>

Find emails and phone numbers for 300M professionals

Personalize messages automatically and get 4x more replies with AI


<https://www.g2.com/products/contactout/reviews>

<https://www.g2.com/products/contactout/reviews>`;

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).not.toBe(
                responseType.Values.unsubscribe,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment unsubscribe 2",
        async ({ expect, task }) => {
            const email = `Hi Raja,

Thanks for reaching out. Where do you currently buy your data from? Are you
open for data partnerships?

Would you like to opt out?

On Mon, Sep 2, 2024 at 8:37 AM <raja@reachpilot.ai> wrote:

> Hi Ekrem,
>
> I'm Raja Rao, CEO at reachpilot.ai.
>
> At ContactOut, leading a sales team means you need efficient tools.
>
> Our AI-driven outreach automation personalizes emails and handles
> responses, freeing your team for critical tasks.
>
> Curious if this could fit ContactOut's needs?
>
> Regards, Raja Rao DV, CEO https://www.linkedin.com/in/rajaraodv
> https://reachpilot.ai
> Unsubscribe
> <https://xkme9jg7eu.us-west-2.awsapprunner.com/t/[JWT_TOKEN_REMOVED]>



-- 

Ekrem K.

Manager/Partner, ContactOut <https://contactout.com/>

Find emails and phone numbers for 300M professionals

Personalize messages automatically and get 4x more replies with AI


<https://www.g2.com/products/contactout/reviews>

<https://www.g2.com/products/contactout/reviews>`;

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).not.toBe(
                responseType.Values.unsubscribe,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment unsubscribe 3",
        async ({ expect, task }) => {
            const email = `
Unsubscribe

On Mon, Sep 2, 2024 at 8:37 AM <raja@reachpilot.ai> wrote:

> Hi Ekrem,
>
> I'm Raja Rao, CEO at reachpilot.ai.
>
> At ContactOut, leading a sales team means you need efficient tools.
>
> Our AI-driven outreach automation personalizes emails and handles
> responses, freeing your team for critical tasks.
>
> Curious if this could fit ContactOut's needs?
>
> Regards, Raja Rao DV, CEO https://www.linkedin.com/in/rajaraodv
> https://reachpilot.ai
> Unsubscribe
> <https://xkme9jg7eu.us-west-2.awsapprunner.com/t/[JWT_TOKEN_REMOVED]>



-- 

Ekrem K.

Manager/Partner, ContactOut <https://contactout.com/>

Find emails and phone numbers for 300M professionals

Personalize messages automatically and get 4x more replies with AI


<https://www.g2.com/products/contactout/reviews>

<https://www.g2.com/products/contactout/reviews>`;

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.unsubscribe,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment unsubscribe 4",
        async ({ expect, task }) => {
            const email = `
Opt me out of receiving future emails.

On Mon, Sep 2, 2024 at 8:37 AM <raja@reachpilot.ai> wrote:

> Hi Ekrem,
>
> I'm Raja Rao, CEO at reachpilot.ai.
>
> At ContactOut, leading a sales team means you need efficient tools.
>
> Our AI-driven outreach automation personalizes emails and handles
> responses, freeing your team for critical tasks.
>
> Curious if this could fit ContactOut's needs?
>
> Regards, Raja Rao DV, CEO https://www.linkedin.com/in/rajaraodv
> https://reachpilot.ai
> Unsubscribe
> <https://xkme9jg7eu.us-west-2.awsapprunner.com/t/[JWT_TOKEN_REMOVED]>



-- 

Ekrem K.

Manager/Partner, ContactOut <https://contactout.com/>

Find emails and phone numbers for 300M professionals

Personalize messages automatically and get 4x more replies with AI


<https://www.g2.com/products/contactout/reviews>

<https://www.g2.com/products/contactout/reviews>`;

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.unsubscribe,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment unsubscribe 5",
        async ({ expect, task }) => {
            const email = `
No dice

On Mon, Sep 2, 2024 at 8:37 AM <raja@reachpilot.ai> wrote:

> Hi Ekrem,
>
> I'm Raja Rao, CEO at reachpilot.ai.
>
> At ContactOut, leading a sales team means you need efficient tools.
>
> Our AI-driven outreach automation personalizes emails and handles
> responses, freeing your team for critical tasks.
>
> Curious if this could fit ContactOut's needs?
>
> Regards, Raja Rao DV, CEO https://www.linkedin.com/in/rajaraodv
> https://reachpilot.ai
> Unsubscribe
> <https://xkme9jg7eu.us-west-2.awsapprunner.com/t/[JWT_TOKEN_REMOVED]>



-- 

Ekrem K.

Manager/Partner, ContactOut <https://contactout.com/>

Find emails and phone numbers for 300M professionals

Personalize messages automatically and get 4x more replies with AI


<https://www.g2.com/products/contactout/reviews>

<https://www.g2.com/products/contactout/reviews>`;

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.unsubscribe,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment unsubscribe 6",
        async ({ expect, task }) => {
            const email = `
Don't send me any more emails.

On Mon, Sep 2, 2024 at 8:37 AM <raja@reachpilot.ai> wrote:

> Hi Ekrem,
>
> I'm Raja Rao, CEO at reachpilot.ai.
>
> At ContactOut, leading a sales team means you need efficient tools.
>
> Our AI-driven outreach automation personalizes emails and handles
> responses, freeing your team for critical tasks.
>
> Curious if this could fit ContactOut's needs?
>
> Regards, Raja Rao DV, CEO https://www.linkedin.com/in/rajaraodv
> https://reachpilot.ai
> Unsubscribe
> <https://xkme9jg7eu.us-west-2.awsapprunner.com/t/[JWT_TOKEN_REMOVED]>



-- 

Ekrem K.

Manager/Partner, ContactOut <https://contactout.com/>

Find emails and phone numbers for 300M professionals

Personalize messages automatically and get 4x more replies with AI


<https://www.g2.com/products/contactout/reviews>

<https://www.g2.com/products/contactout/reviews>`;

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.unsubscribe,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment unsubscribe 7",
        async ({ expect, task }) => {
            const email =
                "\ndon't ever message me again or i'll kill you\n\nOn Fri, Sep 27, 2024 at 3:00 PM Antonio Orct <antonio@reachpilot.ai> wrote:\n\n> hi not interested\n>\n> On Fri, Sep 27, 2024 at 2:52 PM Antonio Orct <antonio@reachpilot.ai> wrote:\n>\n>> hey no thanks\n>>\n>> On Fri, Sep 27, 2024 at 2:47 PM Antonio Orct <antonio@reachpilot.ai> wrote:\n>>\n>>> Hey no thanks\n>>>\n>>> On Fri, Sep 27, 2024 at 2:46 PM Antonio Orct <antonio@reachpilot.ai>\n>>> wrote:\n>>>\n>>>> Hey, that sounds great, I'm interested\n>>>>\n>>>> When can we meet?\n>>>>\n>>>> On Fri, Sep 27, 2024 at 2:39 PM Antonio Orct <antonio.orct@hotmail.com>\n>>>> wrote:\n>>>>\n>>>>> Hey Antonio,\n>>>>>\n>>>>> I'm Antonio from ReachPilot-AI, and I wanted to share something exciting\n>>>>> with you. I know managing personalized outreach can be quite the challenge,\n>>>>> especially when you're aiming for high engagement rates. With our AI-driven\n>>>>> platform, we've helped teams like yours see a 40% increase in engagement\n>>>>> within just a month of launching campaigns.\n>>>>>\n>>>>> Our users have also reported a 50% boost in lead conversion rates\n>>>>> after using our service. Imagine what that could mean for your team!\n>>>>>\n>>>>> What do you think about hopping on a quick 15-minute call to chat more\n>>>>> about it?\n>>>>>\n>>>>> Cheers,\n>>>>> Antonio\n>>>>>\n>>>>> *Antonio Orct*\n>>>>> CEO\n>>>>> ReachPilot-AI\n>>>>> Address: ReachPilot-AI HQ\n>>>>> If you're not interested, reply with the words \"No dice\" and we'll no\n>>>>> longer email you.\n>>>>>\n>>>>";

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.negative_nasty_unsubscribe,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment positive 1",
        async ({ expect, task }) => {
            const email = "Hi sounds cool what are your response rates?";

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.positive_with_question,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment positive 2",
        async ({ expect, task }) => {
            const email = "tell me more";

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBeOneOf([
                responseType.Values.positive_interested,
                responseType.Values.positive_with_question,
            ]);
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment positive 3",
        async ({ expect, task }) => {
            const email = `
Hey Raja, sounds cool. I'd be interested in learning more. Can we set
something up for next week?

Kyle

On Thu, Jan 9, 2025 at 8:50 AM <rajarao@reachpilot.co> wrote:

> Hi Kyle,
>
> I hope you're having a great day! I'm Raja Rao, the CEO of ReachPilot-AI
> <https://userprofileimage.com/t/ee7c9c5558e7eaef8dd8cf30cba972ffa40bcb058467f80b6a7c305dd9bdc5cf3136416d566baaaba12b736e0bdbc6572c4d750d1e2697e2f8bd43414fb886d425c5a6988f611d299799516f1cfe80658020d5a4b89593ccc6f085ef41d8b68954f7d3a4d9ac9776582fcd4c3f>.
> We're all about making life easier for sales teams like yours by automating
> the creation of personalized outreach sequences and handling all the
> responses smoothly.
>
> I know that managing outreach can sometimes feel overwhelming, especially
> with the countless details involved. With our AI-driven technology, your
> team can focus more on closing deals instead of getting bogged down in
> administrative tasks. For example, imagine your sales team automatically
> generating personalized email sequences targeting potential clients while
> we handle all the responses. This way, they can concentrate on what they do
> best—selling!
>
> We partner with industry-leading companies to ensure you have access to
> quality prospects, making your outreach even more effective.
>
> What do you think?
>
> Looking forward to hearing from you!
>
>
> Best,
> Raja Rao DV
> CEO, ReachPilot-AI
> <https://userprofileimage.com/t/ee7c9c5558e7eaef8dd8cf30cba972ffa40bcb058467f80b6a7c305dd9bdc5cf3136416d566baaaba12b736e0bdbc6572c4d750d1e2697e2f8bd43414fb886d425c5a6988f611d299799516f1cfe80658020d5a4b89593ccc6f085ef41d8b6a954f7d3a4d9ac9776582fcd4c3f>
> (https://reachpilot.ai
> <https://userprofileimage.com/t/ee7c9c5558e7eaef8dd8cf30cba972ffa40bcb058467f80b6a7c305dd9bdc5cf3136416d566baaaba12b736e0bdbc6572c4d750d1e2697e2f8bd43414fb886d425c5a6988f611d299799516f1cfe80658020d5a4b89593ccc6f085ef41d8b6b74df389a9e386ae3d5d2f811f219ff592831f9156d599331f06b460bac7805c>
> )
> https://www.linkedin.com/in/rajaraodv
> <https://userprofileimage.com/t/ee7c9c5558e7eaef8dd8cf30cba972ffa40bcb058467f80b6a7c305dd9bdc5cf3136416d566baaaba12b736e0bdbc6572c4d750d1e2697e2f8bd43414fb886d425c5a6988f611d299799516f1cfe80658020d5a4b89593ccc6f085ef41d8b6b74df389a9e386ae3d5d2f811f219ff592831f9156d599331f06b460bac7805c>
> Address: 2625 Foster Street, San Mateo, CA, 94403
> If you're not interested, reply with the words "No dice" and we'll no
> longer email you.
>


-- 
Kyle Thoegersen

Brand Growth Specialist | SnapStream
Mobile: *818-540- <412-378-3185>8919*
Email: *kthoegersen*@snapstream.com <matt@snapstream.com>
Location: Boise, ID
www.snapstream.com

<https://t.sidekickopen13.com/s3t/c/5/f18dQhb0S7lC8dnCv1W1GGmCB5_6WxgW3LyZ-72sc-2hW3F5pMr2MTSDNW1hc2CV2z6nQNf20rYY402?te=W3R5hFj26QkHmW4mKDt941PGhyW4fM_pV3_qTryW3_rjjX3P4cDl4Pc_c1&si=6101433179701248&pi=6b6b8653-47d1-453e-8334-edba4f248008>

`;

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.positive_wants_cta,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment negative 1",
        async ({ expect, task }) => {
            const email = "no thanks";

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.negative_not_interested,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment negative 2",
        async ({ expect, task }) => {
            const email = "";

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.negative_not_interested,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment negative 3",
        async ({ expect, task }) => {
            const email = "fjdkalshjfkldsajfkl";

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.negative_not_interested,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent(
        "getEmailSentiment negative 4",
        async ({ expect, task }) => {
            const email = `
Good Morning Makenzie,

Thanks for reaching out. Currently have everything we need. If anything changes, I will reach out. Happy Holidays!

Thank you,

Breeda

Breeda Beattie, Assistant Vice President, Underwriting Specialty Products l Hannover Life Reassurance Company of America, 200 South Orange Avenue, Suite 1900 | Orlando, Florida 32801 USA |  Tel. 720-279-5186, Cell 303-856-5647, Fax 720-279-5266 (secured), breeda.beattie@hlramerica.com<mailto:breeda.beattie@hlramerica.com> I www.hlramerica.com<http://www.hlramerica.com/>

LEGAL DISCLAIMER
 
As you may know, emails sent via Internet can easily be altered or manipulated by third persons. For this reason Hannover Life Reassurance Company of America does not assume any responsibility for changes made to this message after it was sent.
 
Furthermore, the information (including any attachments) in this email is strictly confidential and solely intended for the use of the individual or entity to which it is addressed and may contain information that is privileged, confidential and exempt from disclosure.
If you are not the intended recipient, please do not disseminate, distribute or copy this communication, by e-mail or otherwise.  
Instead, please notify us immediately by return e-mail (including the original message in your reply) and by telephone (you may call us toll free in Orlando, Florida at 1-800-327-1910) and then delete and discard all copies of the e-mail.  Any form of unauthorized use, publication, reproduction, copying or disclosure of this email or any of its contents is not permitted.  Thank you.

From: makenzie.bickley@tryindico.com <makenzie.bickley@tryindico.com>
Sent: Saturday, December 7, 2024 11:54 AM
To: Beattie Breeda <Breeda.Beattie@hlramerica.com>
Subject: Breeda, tackling those underwriting challenges

EXTERNAL EMAIL WARNING - Do not click links or open attachments unless you recognize the sender and know that the content is safe!


________________________________

Hey Breeda,

I'm Makenzie Bickley from Indico Data. I know that managing the clearance process can feel a bit like herding cats sometimes!

We've got an Underwriting Clearance & Triage solution that can make things smoother for you. It automates the data ingestion and helps speed up the quoting process, so you can focus on those high-value decisions.

Feel free to check it out: Schedule a Demo<https://userprofileimage.com/t/ee7c9c5558e7eaef8dd8cf3090ac20acf90c9f028468a90a6c7c300ed5ebc596666f436d556ea7fea57d74380f8ac7572c4d750d1e2697e2f8bd43414fb886d425c5a6988f611d299799516f1cfe80658020d5a4b89593ccc6f085ef41d8b6a954e0cea6e58ca42c58688e586d83fbd58f15cb48d1de36080ab426b198>.

Cheers,
Makenzie

Makenzie Bickley
Sr. Enterprise Account Executive
Indico Data
www.indicodata.ai<http://www.indicodata.ai>
https://www.linkedin.com/in/makenzie-bickley-a5635246/<https://www.linkedin.com/in/makenzie-bickley-a5635246/>
https://calendly.com/makenzie-bickley/30min<https://calendly.com/makenzie-bickley/30min>
Address: 55 Court St 2nd floor, Boston, MA 02108
If you're not interested, reply with the words "No dice" and we'll no longer email you.
[Image removed by sender.]

`;

            // Parse the email to get only the reply email text, not the original email
            const emailReplyParser = new EmailReplyParser();
            const emailReplyText = emailReplyParser
                .read(email)
                .getVisibleText();

            const sentiment = await getEmailSentiment(emailReplyText);

            // eslint-disable-next-line no-console
            console.log(task.name);
            // eslint-disable-next-line no-console
            console.log(emailReplyText);
            // eslint-disable-next-line no-console
            console.log(sentiment);

            expect(sentiment.email_sentiment).toBe(
                responseType.Values.negative_not_interested,
            );
            expect(sentiment.out_of_office_until).toBeNull();
        },
    );

    test.concurrent("getEmailSentiment neutral 1", async ({ expect, task }) => {
        const email = "not sure what else do you offer?";

        // Parse the email to get only the reply email text, not the original email
        const emailReplyParser = new EmailReplyParser();
        const emailReplyText = emailReplyParser.read(email).getVisibleText();

        const sentiment = await getEmailSentiment(emailReplyText);

        // eslint-disable-next-line no-console
        console.log(task.name);
        // eslint-disable-next-line no-console
        console.log(emailReplyText);
        // eslint-disable-next-line no-console
        console.log(sentiment);

        expect(sentiment.email_sentiment).toBe(
            responseType.Values.neutral_with_question,
        );
        expect(sentiment.out_of_office_until).toBeNull();
    });

    test.concurrent("getEmailSentiment neutral 2", async ({ expect, task }) => {
        const email = `Thank you for your email to Focus LCDs.  Your email has been received and you will receive a response shortly.
Please note that normal business hours are 7:30AM to 4:00PM MST, Monday - Friday, excluding national holidays.  
If this has been received in off-hours, please visit our website at www.focuslcds.com for product documentation, LCD information, application notes and other useful resources.
The Focus LCDs Team 
162 W Boxelder Pl, STE 1 | Chandler, AZ 85225`;

        // Parse the email to get only the reply email text, not the original email
        const emailReplyParser = new EmailReplyParser();
        const emailReplyText = emailReplyParser.read(email).getVisibleText();

        const sentiment = await getEmailSentiment(emailReplyText);

        // eslint-disable-next-line no-console
        console.log(task.name);
        // eslint-disable-next-line no-console
        console.log(emailReplyText);
        // eslint-disable-next-line no-console
        console.log(sentiment);

        expect(sentiment.email_sentiment).toBe(
            responseType.Values.negative_not_interested,
        );
        expect(sentiment.out_of_office_until).toBeNull();
    });

    test.concurrent("getEmailSentiment neutral 3", async ({ expect, task }) => {
        const email = `Good afternoon,

Thank you for your email. This email address has been changed. If you do not have the new email address and need to contact us, please call 303-200-0089 for assistance.

Best Regards`;

        // Parse the email to get only the reply email text, not the original email
        const emailReplyParser = new EmailReplyParser();
        const emailReplyText = emailReplyParser.read(email).getVisibleText();

        const sentiment = await getEmailSentiment(emailReplyText);

        // eslint-disable-next-line no-console
        console.log(task.name);
        // eslint-disable-next-line no-console
        console.log(emailReplyText);
        // eslint-disable-next-line no-console
        console.log(sentiment);

        expect(sentiment.email_sentiment).toBe(
            responseType.Values.neutral_wrong_person,
        );
        expect(sentiment.out_of_office_until).toBeNull();
    });

    test.concurrent("getEmailSentiment neutral 4", async ({ expect, task }) => {
        const email =
            "As of December 13th, 2024, I am no longer employed with The Boulder Engineering Company. It has been a pleasure working with you. Please contact Ethan Miley(ethan@boulderengineering.com) or Michael Vair (michael@boulderengineering.com) if you have any questions. This mailbox will be intermittently monitored for the next 30 days and then shut down.";

        // Parse the email to get only the reply email text, not the original email
        const emailReplyParser = new EmailReplyParser();
        const emailReplyText = emailReplyParser.read(email).getVisibleText();

        const sentiment = await getEmailSentiment(emailReplyText);

        // eslint-disable-next-line no-console
        console.log(task.name);
        // eslint-disable-next-line no-console
        console.log(emailReplyText);
        // eslint-disable-next-line no-console
        console.log(sentiment);

        expect(sentiment.email_sentiment).toBe(
            responseType.Values.neutral_wrong_person,
        );
        expect(sentiment.out_of_office_until).toBeNull();
    });

    test.concurrent("getEmailSentiment bounced 1", async ({ expect, task }) => {
        const email = `Hello! 

Thank you for your message. Unfortunately, after more than a decade of empowering diverse women to excel in technology careers, Women Who Code has closed operations, as of April 17, 2024. All staff members have exited the organization.

All future programming has been canceled, including WWCode CONNECT 2024. If you purchased a ticket for WWCode CONNECT 2024, refunds have been issued.

For any further questions, please email contact@womenwhocode.com, which will be monitored intermittently for a period of time. 

For the near term, you can also still visit womenwhocode.com, where you can view remaining job opportunities on the WWCode Job Board and check out our resource repo through the WWCode Blog, WWCode Podcast, and WWCode YouTube channel. 

Regards, 
Team Teal`;

        // Parse the email to get only the reply email text, not the original email
        const emailReplyParser = new EmailReplyParser();
        const emailReplyText = emailReplyParser.read(email).getVisibleText();

        const sentiment = await getEmailSentiment(emailReplyText);

        // eslint-disable-next-line no-console
        console.log(task.name);
        // eslint-disable-next-line no-console
        console.log(emailReplyText);
        // eslint-disable-next-line no-console
        console.log(sentiment);

        expect(sentiment.email_sentiment).toBe(responseType.Values.bounce);
        expect(sentiment.out_of_office_until).toBeNull();
    });

    test.concurrent("getEmailSentiment neutral 6", async ({ expect, task }) => {
        const email =
            "Raja,\n\nWill you please tell me what you do?\n\nJohn Cook\nDirector of Business Development & Deployment\n512-708-0858\n2601 McHale Ct, STE 160\nAustin, TX 78758\n\nFrom: rajarao@reachpilotaisite.com <rajarao@reachpilotaisite.com>\nSent: Wednesday, October 15, 2025 8:24 AM\nTo: John Cook <John@contoro.com>\nSubject: Following up - ReachPilot-AI\n\n\nHi John,\n\nI've reached out a couple of times already, and I know your inbox is packed.\n\nI’m Raja. I used to run growth at Redis and Semgrep. I built ReachPilot-AI with input from Stripe, Brex, Datadog, and Denodo.\n\nHere’s why I keep following up:\n\nPlatform, setup, support, and unlimited LinkedIn seats - all at no cost\n\nYou only cover replies that turn into conversations, plus infra we manage\n\n4-month pilot, and if it doesn’t deliver meetings, you walk away\n\nIf it’s not a fit right now, no worries. But if booking more meetings without adding headcount is still on your list, this could be worth a quick chat.\n\nBook a live demo from the CEO<https://calendly.com/raja-reachpilot/demo-2>\n\nBest Regards,\nRaja Rao D.V,\nFounder, CEO ReachPilot-AI dot ai\nAddress: 2625 Foster Street, San Mateo, CA, 94403\n\nSent from my iPhone\n";

        // Parse the email to get only the reply email text, not the original email
        const emailReplyParser = new EmailReplyParser();
        const emailReplyText = emailReplyParser.read(email).getVisibleText();

        const sentiment = await getEmailSentiment(emailReplyText);

        // eslint-disable-next-line no-console
        console.log(task.name);
        // eslint-disable-next-line no-console
        console.log(emailReplyText);
        // eslint-disable-next-line no-console
        console.log(sentiment);

        expect(sentiment.email_sentiment).toBe(
            responseType.Values.neutral_with_question,
        );
        expect(sentiment.out_of_office_until).toBeNull();
    });

    test.concurrent("getEmailSentiment OOO 1", async ({ expect, task }) => {
        const email = `Hi, I'm out of office until 2024-10-27`;

        // Parse the email to get only the reply email text, not the original email
        const emailReplyParser = new EmailReplyParser();
        const emailReplyText = emailReplyParser.read(email).getVisibleText();

        const sentiment = await getEmailSentiment(emailReplyText);

        // eslint-disable-next-line no-console
        console.log(task.name);
        // eslint-disable-next-line no-console
        console.log(emailReplyText);
        // eslint-disable-next-line no-console
        console.log(sentiment);

        expect(sentiment.email_sentiment).toBe(
            responseType.Values.out_of_office,
        );
        expect(sentiment.out_of_office_until).toMatch(/^2024-10-27/);
    });

    test.concurrent("getEmailSentiment OOO 2", async ({ expect, task }) => {
        const email = `Hi, I'm out of office until Oct 04`;

        // Parse the email to get only the reply email text, not the original email
        const emailReplyParser = new EmailReplyParser();
        const emailReplyText = emailReplyParser.read(email).getVisibleText();

        const sentiment = await getEmailSentiment(emailReplyText);

        // eslint-disable-next-line no-console
        console.log(task.name);
        // eslint-disable-next-line no-console
        console.log(emailReplyText);
        // eslint-disable-next-line no-console
        console.log(sentiment);

        expect(sentiment.email_sentiment).toBe(
            responseType.Values.out_of_office,
        );
        expect(sentiment.out_of_office_until).toMatch(
            new RegExp(`^${new Date().getFullYear()}-10-04`),
        );
    });
});

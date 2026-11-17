"use client";

import React from "react";
import { X } from "lucide-react";

export default function OneClickWalkthroughVideoPage() {
  const handleClose = () => {
    if (window.opener) {
      window.close();
    } else {
      window.history.back();
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-black">
      {/* Close Button */}
      <button
        onClick={handleClose}
        className="absolute right-6 top-6 z-20 rounded-full bg-black/50 p-3 text-white/80 backdrop-blur-sm transition-all duration-200 hover:bg-black/70 hover:text-white"
        title="Close video">
        <X className="h-6 w-6" />
      </button>

      {/* Title */}
      <div className="absolute left-6 top-6 z-20">
        <h1 className="text-xl font-semibold text-white">
          One-Click Campaign Walkthrough
        </h1>
        <p className="text-sm text-white/60">
          Step-by-step guide to launching campaigns
        </p>
      </div>

      {/* Content Container */}
      <div className="relative mx-auto w-full max-w-6xl px-6">
        <div className="relative overflow-hidden rounded-xl bg-zinc-900 p-8 shadow-2xl">
          {/* Script Content */}
          <div className="max-h-[80vh] space-y-6 overflow-y-auto text-white">
            <div className="prose prose-invert max-w-none">
              <h2 className="mb-4 text-2xl font-bold text-orange-400">
                One-Click Campaign in Action
              </h2>

              <p className="text-lg leading-relaxed">
                Now let's see InstasSDR's one-click campaign in action. I'm
                going to show you how you can go from zero to a fully launched
                email campaign in just minutes. This is what sets InstasSDR
                apart - the incredible speed and automation that gets your
                outreach running immediately.
              </p>

              <div className="space-y-8">
                <div className="rounded-lg border-l-4 border-orange-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-orange-400">
                    Step 1: Campaign Name & Setup
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> A clean, simple form
                    asking for your campaign name.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong>{" "}
                    InstasSDR is preparing to orchestrate the entire campaign
                    creation process. This isn't just naming a campaign - you're
                    initiating an AI-powered workflow that will handle lead
                    discovery, email creation, and personalization
                    automatically.
                  </p>
                  <p className="text-orange-300">
                    <strong>Key point:</strong> Notice how simple this first
                    step is. We've eliminated the complexity that usually comes
                    with campaign setup. No technical configuration needed -
                    just give your campaign a name and you're ready to move
                    forward.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-blue-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-blue-400">
                    Step 2: Campaign Offer
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> A form to describe what
                    you're offering - whether it's a product demo, free trial,
                    consultation, or any other value proposition.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong> This
                    step is crucial because our AI uses your offer to craft
                    personalized, relevant emails that resonate with prospects.
                    The AI analyzes your offer and determines the best messaging
                    approach for maximum engagement.
                  </p>
                  <p className="text-blue-300">
                    <strong>Key point:</strong> The AI doesn't just insert your
                    offer into a template. It understands context and creates
                    truly personalized messages that feel human and relevant to
                    each prospect.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-green-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-green-400">
                    Step 3: Account Search Analysis
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> Our AI analyzes your ideal
                    customer profile and suggests targeting parameters.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong>{" "}
                    InstasSDR is now searching through our 750+ million lead
                    database, using advanced algorithms to identify companies
                    that match your ideal customer profile. This isn't random
                    prospecting - it's precision targeting.
                  </p>
                  <p className="text-green-300">
                    <strong>Speed advantage:</strong> What used to take hours of
                    manual research happens in seconds. The AI can analyze
                    thousands of potential companies instantly.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-purple-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-purple-400">
                    Step 4: Lead Search & Selection
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> A curated list of
                    high-quality prospects that match your criteria, complete
                    with job titles, company information, and contact details.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong> Our AI
                    has not only found the right companies but identified the
                    specific decision-makers within those companies. It's
                    analyzed org charts, recent job changes, and engagement
                    patterns to select the most promising contacts.
                  </p>
                  <p className="text-purple-300">
                    <strong>Crucial detail:</strong> Notice the data quality -
                    verified email addresses, current job titles, and recent
                    company information. This high data quality is what drives
                    our superior open and response rates.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-pink-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-pink-400">
                    Step 5: Sender Personas
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> Options to set up or
                    select sender personas - the "from" identity for your
                    emails.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong>{" "}
                    InstasSDR helps you establish credible, authentic sender
                    identities that prospects will trust and want to engage
                    with. This includes email authentication and reputation
                    management.
                  </p>
                  <p className="text-pink-300">
                    <strong>Speed advantage:</strong> No need to worry about SPF
                    records, DKIM authentication, or domain reputation - it's
                    all handled automatically.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-yellow-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-yellow-400">
                    Step 6: Video Emails (Optional)
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> The option to include
                    personalized video messages in your campaign.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong> If you
                    choose this option, InstasSDR can generate personalized
                    video thumbnails and integrate them seamlessly into your
                    email sequence. Videos dramatically increase engagement
                    rates.
                  </p>
                  <p className="text-yellow-300">
                    <strong>Key point:</strong> This is optional but powerful.
                    Video emails can increase response rates by 300% or more.
                    InstasSDR makes it easy to include them without any
                    technical complexity.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-teal-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-teal-400">
                    Step 7: Email A/B Testing
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> Options to test different
                    subject lines, email content, or sending times.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong>{" "}
                    InstasSDR automatically sets up split tests to optimize your
                    campaign performance. The AI will test variations and
                    automatically send more emails using the winning version.
                  </p>
                  <p className="text-teal-300">
                    <strong>Speed advantage:</strong> While you could spend days
                    setting up and analyzing tests manually, InstasSDR handles
                    this optimization automatically in the background.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-indigo-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-indigo-400">
                    Step 8: Email Sequence Creation
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> AI-generated email
                    sequences tailored to your offer and target audience.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong> This is
                    where the magic happens. Our AI creates personalized,
                    multi-touch email sequences that feel human and relevant.
                    Each email builds on the previous one, creating a natural
                    conversation flow.
                  </p>
                  <p className="text-indigo-300">
                    <strong>Crucial detail:</strong> The AI understands email
                    cadence, timing, and follow-up psychology to maximize
                    response rates while avoiding being pushy or spammy.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-red-500 bg-zinc-800 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-red-400">
                    Step 9: Response Handling
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> Automated rules for
                    handling replies, out-of-office messages, and different
                    types of responses.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong>{" "}
                    InstasSDR sets up intelligent response handling that can
                    categorize replies, stop sequences for interested prospects,
                    and flag high-priority responses for your immediate
                    attention.
                  </p>
                  <p className="text-red-300">
                    <strong>Speed advantage:</strong> No more manually
                    monitoring email responses or accidentally sending
                    follow-ups to people who already replied. It's all handled
                    automatically.
                  </p>
                </div>

                <div className="rounded-lg border-l-4 border-green-400 bg-gradient-to-r from-green-900/50 to-blue-900/50 p-6">
                  <h3 className="mb-3 text-xl font-semibold text-green-400">
                    Step 10: Launch Campaign
                  </h3>
                  <p className="mb-4">
                    <strong>What you'll see:</strong> A final review screen and
                    the launch button.
                  </p>
                  <p className="mb-4">
                    <strong>What's happening behind the scenes:</strong>{" "}
                    InstasSDR performs final checks on deliverability, email
                    authentication, and compliance. Once you hit launch, the
                    campaign starts running automatically.
                  </p>
                  <p className="font-semibold text-green-300">
                    <strong>The moment of truth:</strong> You've just gone from
                    zero to a fully operational, AI-powered email campaign in
                    under 10 minutes. This is what used to take days or weeks
                    with traditional tools.
                  </p>
                </div>
              </div>

              <div className="mt-8 rounded-lg bg-gradient-to-r from-orange-900/50 to-red-900/50 p-8">
                <h3 className="mb-6 text-center text-2xl font-bold">
                  The Speed Advantage - Summary
                </h3>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-lg bg-red-900/30 p-4">
                    <h4 className="mb-3 text-lg font-semibold text-red-300">
                      Traditional approach:
                    </h4>
                    <ul className="space-y-2 text-sm">
                      <li>• Hours of manual lead research</li>
                      <li>• Days of email template creation</li>
                      <li>• Manual A/B test setup and analysis</li>
                      <li>• Constant monitoring and optimization</li>
                      <li className="font-semibold text-red-400">
                        • Total time: 2-4 weeks to launch
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-lg bg-green-900/30 p-4">
                    <h4 className="mb-3 text-lg font-semibold text-green-300">
                      InstasSDR approach:
                    </h4>
                    <ul className="space-y-2 text-sm">
                      <li>• AI finds leads automatically in seconds</li>
                      <li>• AI creates personalized emails instantly</li>
                      <li>
                        • AI handles testing and optimization automatically
                      </li>
                      <li>• AI manages responses and follow-ups</li>
                      <li className="font-semibold text-green-400">
                        • Total time: 10 minutes to launch
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6 rounded-lg bg-gradient-to-r from-orange-500/20 to-yellow-500/20 p-4 text-center">
                  <p className="text-lg font-semibold">
                    That's the power of InstasSDR's one-click campaign. You get
                    enterprise-level outreach capabilities with consumer-level
                    simplicity.
                  </p>
                  <p className="mt-2 text-orange-300">
                    Your campaign is running and generating responses while your
                    competitors are still building their prospect lists.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

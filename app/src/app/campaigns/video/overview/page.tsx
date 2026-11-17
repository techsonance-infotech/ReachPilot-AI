"use client";

import React from "react";
import { X } from "lucide-react";

export default function CampaignOverviewVideoPage() {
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
          Campaign Types Overview
        </h1>
        <p className="text-sm text-white/60">
          Complete guide to all campaign types
        </p>
      </div>

      {/* Content Container */}
      <div className="relative mx-auto w-full max-w-6xl px-6">
        <div className="relative overflow-hidden rounded-xl bg-zinc-900 p-8 shadow-2xl">
          {/* Script Content */}
          <div className="max-h-[80vh] space-y-6 overflow-y-auto text-white">
            <div className="prose prose-invert max-w-none">
              <h2 className="mb-4 text-2xl font-bold">Welcome to InstasSDR!</h2>

              <p className="text-lg leading-relaxed">
                Today I'll give you a complete overview of all the different
                types of campaigns you can run to supercharge your outbound
                sales and marketing efforts. We've designed these campaigns to
                fit every business need, whether you have existing leads or need
                us to find them for you.
              </p>

              <p className="text-lg leading-relaxed">
                InstasSDR offers campaigns in two main categories. First,{" "}
                <strong className="text-blue-400">
                  AI-Powered Lead Discovery
                </strong>
                , where we find the perfect prospects for you from our 750+
                million lead database. And second,{" "}
                <strong className="text-green-400">Your Own Lead Lists</strong>,
                where you provide the contacts and we handle the outreach.
              </p>

              <h3 className="mb-4 mt-8 text-xl font-semibold text-blue-400">
                AI-Powered Lead Discovery Campaigns
              </h3>

              <div className="space-y-4">
                <div className="rounded-lg bg-zinc-800 p-4">
                  <h4 className="text-lg font-semibold text-orange-400">
                    1. One-Click Email Campaign
                  </h4>
                  <p>
                    This is our flagship campaign, and it's exactly what it
                    sounds like. With just one click, our AI agents
                    automatically select ideal prospects from our massive
                    database and create a complete email campaign for you.
                    Perfect for cold outbound prospecting, lead generation, and
                    replacing expensive ads with targeted outreach.
                  </p>
                </div>

                <div className="rounded-lg bg-zinc-800 p-4">
                  <h4 className="text-lg font-semibold text-teal-400">
                    2. Look-Alike Account Campaign
                  </h4>
                  <p>
                    Give us examples of your ideal customers, and our AI will
                    find similar companies and target their key decision-makers
                    automatically. Perfect for account-based marketing,
                    competitor analysis, and market expansion into similar
                    verticals.
                  </p>
                </div>

                <div className="rounded-lg bg-zinc-800 p-4">
                  <h4 className="text-lg font-semibold text-purple-400">
                    3. ABM Domain Campaign
                  </h4>
                  <p>
                    Target specific companies by providing their domains. We'll
                    find the right people within those exact organizations.
                    Perfect for enterprise targeting, strategic account
                    penetration, and named account campaigns.
                  </p>
                </div>

                <div className="rounded-lg bg-zinc-800 p-4">
                  <h4 className="text-lg font-semibold text-pink-400">
                    4. Event and Webinar Promotion Campaign
                  </h4>
                  <p>
                    Automatically promote your events or webinars to fresh
                    audiences using our leads database. Perfect for event
                    promotion, webinar marketing, and audience expansion beyond
                    your existing network.
                  </p>
                </div>

                <div className="rounded-lg bg-zinc-800 p-4">
                  <h4 className="text-lg font-semibold text-yellow-400">
                    5. Product Trial Campaign
                  </h4>
                  <p>
                    Drive trial signups by targeting new prospects with
                    campaigns highlighting your product features. Perfect for
                    product trials, feature showcasing, and conversion campaigns
                    for new user acquisition.
                  </p>
                </div>
              </div>

              <h3 className="mb-4 mt-8 text-xl font-semibold text-green-400">
                Your Own Lead List Campaigns
              </h3>

              <div className="space-y-4">
                <div className="rounded-lg bg-zinc-800 p-4">
                  <h4 className="text-lg font-semibold text-blue-400">
                    6. CSV Upload Campaign
                  </h4>
                  <p>
                    Upload your existing contact lists and create personalized
                    email campaigns. Perfect for existing prospect outreach,
                    customer re-engagement, and lead nurturing campaigns.
                  </p>
                </div>

                <div className="rounded-lg bg-zinc-800 p-4">
                  <h4 className="text-lg font-semibold text-indigo-400">
                    7. CRM Integration Campaigns
                  </h4>
                  <p>
                    Connect directly to your Salesforce or HubSpot and create
                    campaigns targeting your existing leads and contacts.
                    Perfect for CRM lead outreach, sales follow-up automation,
                    and pipeline acceleration.
                  </p>
                </div>
              </div>

              <h3 className="mb-4 mt-8 text-xl font-semibold text-blue-600">
                LinkedIn Campaigns
              </h3>

              <div className="rounded-lg bg-zinc-800 p-4">
                <h4 className="text-lg font-semibold text-blue-500">
                  8. LinkedIn Outreach Campaign
                </h4>
                <p>
                  Target prospects on LinkedIn with personalized connection
                  requests and follow-up sequences. Perfect for professional
                  networking, B2B relationship building, and LinkedIn-first
                  outreach strategies. Available formats include LinkedIn Basic
                  Search, LinkedIn Sales Navigator integration, and LinkedIn CSV
                  Upload.
                </p>
              </div>

              <h3 className="mb-4 mt-8 text-xl font-semibold text-red-400">
                Trigger-Based Campaigns
              </h3>

              <div className="rounded-lg bg-zinc-800 p-4">
                <h4 className="text-lg font-semibold text-red-400">
                  9. Behavioral Trigger Campaigns
                </h4>
                <p>
                  Automatically send targeted emails based on prospect behavior
                  and actions. Perfect for website visitor follow-up, email
                  engagement nurturing, and behavioral response sequences.
                </p>
              </div>

              <div className="mt-8 rounded-lg bg-gradient-to-r from-blue-900/50 to-purple-900/50 p-6">
                <h3 className="mb-4 text-xl font-semibold">Key Advantage</h3>
                <p className="text-lg">
                  Whether you need us to find prospects or you have your own
                  lists, InstasSDR handles the personalization, timing, and
                  delivery, so you can focus on closing deals instead of writing
                  emails.
                </p>
              </div>

              <div className="mt-8 rounded-lg bg-gradient-to-r from-orange-900/50 to-pink-900/50 p-6 text-center">
                <p className="text-lg font-semibold">
                  Ready to see how fast you can launch your first campaign?{" "}
                  <br />
                  <span className="text-orange-400">
                    Let's dive into our one-click workflow next!
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

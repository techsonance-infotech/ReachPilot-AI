"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  campaignStatus,
  campaignType,
  intentConfigSchema,
  IntentRestDay,
  IntentServiceType,
  IntentStageType,
} from "@reachpilot-ai/db";
import { useCreateIntentCampaign } from "@/client/api/mutations/campaign";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import { Card } from "@/client/components/ui/card";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { Textarea } from "@/client/components/ui/textarea";
import { Checkbox } from "@/client/components/ui/checkbox";
import { Switch } from "@/client/components/ui/switch";

const ALL_SERVICES: IntentServiceType[] = ["app", "web", "ai", "automation"];
const ALL_STAGES: IntentStageType[] = [
  "idea",
  "pre-dev",
  "mvp",
  "scaling",
  "unknown",
];
const ALL_REST_DAYS: IntentRestDay[] = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
];

function splitCommaOrLine(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function LinkedInIntentCreationStep() {
  const router = useRouter();
  const { data: sellerPersonas } = useQuery(sellerPersonaApi.all);
  const { mutateAsync: createIntentCampaign, isPending } =
    useCreateIntentCampaign();

  const [name, setName] = useState("");
  const [sellerPersonaId, setSellerPersonaId] = useState("");
  const [keywordsText, setKeywordsText] = useState(
    "looking for app developer\nneed MVP developer\nlooking for AI integration partner",
  );
  const [negativeKeywordsText, setNegativeKeywordsText] = useState(
    "hiring, we are hiring, vacancy, internship",
  );
  const [countriesText, setCountriesText] = useState("US, UK, DE, AE");
  const [services, setServices] = useState<IntentServiceType[]>([
    "app",
    "web",
    "ai",
    "automation",
  ]);
  const [allowedStages, setAllowedStages] = useState<IntentStageType[]>([
    "idea",
    "pre-dev",
    "mvp",
  ]);
  const [maxPostAgeHours, setMaxPostAgeHours] = useState(24);
  const [minConfidence, setMinConfidence] = useState(75);
  const [dailySearchCap, setDailySearchCap] = useState(10);
  const [dailyProfileViewCap, setDailyProfileViewCap] = useState(20);
  const [dailyConnectCap, setDailyConnectCap] = useState(15);
  const [dailyCommentCap, setDailyCommentCap] = useState(10);
  const [dailyLikeCap, setDailyLikeCap] = useState(20);
  const [sessionWindowsText, setSessionWindowsText] = useState(
    "10:00-11:00, 15:00-16:00",
  );
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [restDays, setRestDays] = useState<IntentRestDay[]>(["SUN"]);
  const [emailDelayMin, setEmailDelayMin] = useState(24);
  const [emailDelayMax, setEmailDelayMax] = useState(48);
  const [engageProbability, setEngageProbability] = useState(0.3);
  const [autoApprove, setAutoApprove] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [dryRun, setDryRun] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleItem = <T extends string>(
    list: T[],
    item: T,
    setter: (next: T[]) => void,
  ) => {
    setter(
      list.includes(item)
        ? list.filter((entry) => entry !== item)
        : [...list, item],
    );
  };

  const handleSubmit = async (
    targetStatus:
      | typeof campaignStatus.Values.Draft
      | typeof campaignStatus.Values.Running,
  ) => {
    setValidationError(null);

    const parsedConfig = intentConfigSchema.safeParse({
      keywords: splitCommaOrLine(keywordsText),
      negative_keywords: splitCommaOrLine(negativeKeywordsText),
      max_post_age_hours: Number(maxPostAgeHours),
      target_countries: splitCommaOrLine(countriesText).map((c) =>
        c.toUpperCase(),
      ),
      services,
      allowed_stages: allowedStages,
      min_confidence: Number(minConfidence),
      daily_search_cap: Number(dailySearchCap),
      daily_profile_view_cap: Number(dailyProfileViewCap),
      daily_connect_cap: Number(dailyConnectCap),
      daily_comment_cap: Number(dailyCommentCap),
      daily_like_cap: Number(dailyLikeCap),
      session_windows: splitCommaOrLine(sessionWindowsText),
      timezone: timezone.trim(),
      rest_days: restDays,
      auto_approve: autoApprove,
      email_enabled: emailEnabled,
      email_delay_hours: [Number(emailDelayMin), Number(emailDelayMax)],
      engage_probability: Number(engageProbability),
      dry_run: dryRun,
    });

    if (!parsedConfig.success) {
      const firstIssue = parsedConfig.error.issues[0];
      const msg = `${firstIssue.path.join(".") || "config"}: ${firstIssue.message}`;
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    try {
      await createIntentCampaign({
        name: name.trim() || undefined,
        type: campaignType.Values.LINKEDIN_INTENT_SEARCH,
        intent_config: parsedConfig.data,
        seller_persona_id: sellerPersonaId || undefined,
        status: targetStatus,
      });

      toast.success(
        targetStatus === campaignStatus.Values.Running
          ? "LinkedIn Intent Search campaign created and started"
          : "LinkedIn Intent Search campaign saved as draft",
      );
      router.push("/campaigns");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create campaign";
      setValidationError(message);
      toast.error(message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <TitleHeader
        title="Create LinkedIn Intent Search Campaign"
        subtext="Search LinkedIn posts from the last 24 hours for active buying intent, filter out hiring and vendor noise, and route qualified leads into outreach."
      />

      <Card className="mt-6 space-y-6 border-zinc-800 bg-zinc-950 p-6 text-zinc-100">
        {validationError && (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {validationError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="intent-name">Campaign Name (optional)</Label>
            <Input
              id="intent-name"
              placeholder="e.g. US/UK MVP Buyer Intent"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>

          <div>
            <Label htmlFor="intent-persona">Sender Persona</Label>
            <select
              id="intent-persona"
              value={sellerPersonaId}
              onChange={(e) => setSellerPersonaId(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100">
              <option value="">Auto-select persona with LinkedIn</option>
              {(sellerPersonas || []).map((persona) => (
                <option key={persona.id} value={persona.id}>
                  {persona.name}
                  {(persona.linkedin_accounts?.length ?? 0) > 0
                    ? " (LinkedIn connected)"
                    : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="intent-keywords">
              Search Keywords (one per line or comma separated)
            </Label>
            <Textarea
              id="intent-keywords"
              rows={4}
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>

          <div>
            <Label htmlFor="intent-negative-keywords">Negative Keywords</Label>
            <Textarea
              id="intent-negative-keywords"
              rows={4}
              value={negativeKeywordsText}
              onChange={(e) => setNegativeKeywordsText(e.target.value)}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="intent-countries">
              Target Countries (ISO codes)
            </Label>
            <Input
              id="intent-countries"
              value={countriesText}
              onChange={(e) => setCountriesText(e.target.value)}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>

          <div>
            <Label htmlFor="intent-max-age">Max Post Age (hours, max 24)</Label>
            <Input
              id="intent-max-age"
              type="number"
              min={1}
              max={24}
              value={maxPostAgeHours}
              onChange={(e) => setMaxPostAgeHours(Number(e.target.value))}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>

          <div>
            <Label htmlFor="intent-confidence">Min Confidence (0-100)</Label>
            <Input
              id="intent-confidence"
              type="number"
              min={0}
              max={100}
              value={minConfidence}
              onChange={(e) => setMinConfidence(Number(e.target.value))}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <Label>Target Services</Label>
            <div className="mt-2 flex flex-wrap gap-4">
              {ALL_SERVICES.map((svc) => (
                <label
                  key={svc}
                  className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={services.includes(svc)}
                    onCheckedChange={() =>
                      toggleItem(services, svc, setServices)
                    }
                  />
                  <span className="uppercase">{svc}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label>Allowed Buyer Stages</Label>
            <div className="mt-2 flex flex-wrap gap-4">
              {ALL_STAGES.map((stage) => (
                <label
                  key={stage}
                  className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={allowedStages.includes(stage)}
                    onCheckedChange={() =>
                      toggleItem(allowedStages, stage, setAllowedStages)
                    }
                  />
                  <span>{stage}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Label>Daily Safety Caps</Label>
          <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-5">
            <div>
              <Label htmlFor="cap-search" className="text-xs text-zinc-400">
                Searches
              </Label>
              <Input
                id="cap-search"
                type="number"
                min={1}
                max={100}
                value={dailySearchCap}
                onChange={(e) => setDailySearchCap(Number(e.target.value))}
                className="mt-1 border-zinc-800 bg-zinc-900"
              />
            </div>
            <div>
              <Label htmlFor="cap-profile" className="text-xs text-zinc-400">
                Profile Views
              </Label>
              <Input
                id="cap-profile"
                type="number"
                min={1}
                max={100}
                value={dailyProfileViewCap}
                onChange={(e) => setDailyProfileViewCap(Number(e.target.value))}
                className="mt-1 border-zinc-800 bg-zinc-900"
              />
            </div>
            <div>
              <Label htmlFor="cap-connect" className="text-xs text-zinc-400">
                Connects
              </Label>
              <Input
                id="cap-connect"
                type="number"
                min={1}
                max={100}
                value={dailyConnectCap}
                onChange={(e) => setDailyConnectCap(Number(e.target.value))}
                className="mt-1 border-zinc-800 bg-zinc-900"
              />
            </div>
            <div>
              <Label htmlFor="cap-comment" className="text-xs text-zinc-400">
                Comments
              </Label>
              <Input
                id="cap-comment"
                type="number"
                min={1}
                max={100}
                value={dailyCommentCap}
                onChange={(e) => setDailyCommentCap(Number(e.target.value))}
                className="mt-1 border-zinc-800 bg-zinc-900"
              />
            </div>
            <div>
              <Label htmlFor="cap-like" className="text-xs text-zinc-400">
                Likes
              </Label>
              <Input
                id="cap-like"
                type="number"
                min={1}
                max={100}
                value={dailyLikeCap}
                onChange={(e) => setDailyLikeCap(Number(e.target.value))}
                className="mt-1 border-zinc-800 bg-zinc-900"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="intent-windows">
              Session Windows (HH:MM-HH:MM, comma separated)
            </Label>
            <Input
              id="intent-windows"
              value={sessionWindowsText}
              onChange={(e) => setSessionWindowsText(e.target.value)}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>

          <div>
            <Label htmlFor="intent-timezone">Timezone</Label>
            <Input
              id="intent-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>
        </div>

        <div>
          <Label>Rest Days (no automation runs)</Label>
          <div className="mt-2 flex flex-wrap gap-4">
            {ALL_REST_DAYS.map((day) => (
              <label
                key={day}
                className="flex cursor-pointer items-center gap-2 text-sm">
                <Checkbox
                  checked={restDays.includes(day)}
                  onCheckedChange={() => toggleItem(restDays, day, setRestDays)}
                />
                <span>{day}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <Label htmlFor="email-delay-min">Email Delay Min (hours)</Label>
            <Input
              id="email-delay-min"
              type="number"
              min={0}
              max={168}
              value={emailDelayMin}
              onChange={(e) => setEmailDelayMin(Number(e.target.value))}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>
          <div>
            <Label htmlFor="email-delay-max">Email Delay Max (hours)</Label>
            <Input
              id="email-delay-max"
              type="number"
              min={0}
              max={168}
              value={emailDelayMax}
              onChange={(e) => setEmailDelayMax(Number(e.target.value))}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>
          <div>
            <Label htmlFor="engage-prob">Engage Probability (0-1)</Label>
            <Input
              id="engage-prob"
              type="number"
              step="0.05"
              min={0}
              max={1}
              value={engageProbability}
              onChange={(e) => setEngageProbability(Number(e.target.value))}
              className="mt-1.5 border-zinc-800 bg-zinc-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-zinc-800 pt-4 md:grid-cols-3">
          <div className="flex items-center justify-between rounded-md border border-zinc-800 p-3">
            <div>
              <Label htmlFor="toggle-dry-run">Dry Run Mode</Label>
              <p className="text-xs text-zinc-400">
                Draft leads and messages without sending
              </p>
            </div>
            <Switch
              id="toggle-dry-run"
              checked={dryRun}
              onCheckedChange={setDryRun}
            />
          </div>

          <div className="flex items-center justify-between rounded-md border border-zinc-800 p-3">
            <div>
              <Label htmlFor="toggle-auto-approve">Auto Approve</Label>
              <p className="text-xs text-zinc-400">
                Keep off during initial calibration
              </p>
            </div>
            <Switch
              id="toggle-auto-approve"
              checked={autoApprove}
              onCheckedChange={setAutoApprove}
            />
          </div>

          <div className="flex items-center justify-between rounded-md border border-zinc-800 p-3">
            <div>
              <Label htmlFor="toggle-email-enabled">Email Follow-up</Label>
              <p className="text-xs text-zinc-400">
                Send delayed email after connect
              </p>
            </div>
            <Switch
              id="toggle-email-enabled"
              checked={emailEnabled}
              onCheckedChange={setEmailEnabled}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => handleSubmit(campaignStatus.Values.Draft)}>
            Save as Draft
          </Button>
          <Button
            type="button"
            disabled={isPending}
            onClick={() => handleSubmit(campaignStatus.Values.Running)}>
            Create Campaign
          </Button>
        </div>
      </Card>
    </div>
  );
}

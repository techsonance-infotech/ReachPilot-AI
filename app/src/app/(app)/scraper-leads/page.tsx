"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Play,
  Radar,
  RefreshCw,
  Search,
  Send,
  Sparkles,
} from "lucide-react";

interface BuyingSignal {
  code: string;
  label: string;
  points: number;
}

interface ScraperLead {
  id: string;
  first_name: string | null;
  last_name: string | null;
  role: string | null;
  company_name: string;
  domain: string | null;
  country: string | null;
  linkedin_url: string | null;
  linkedin_search_url: string | null;
  email: string | null;
  email_status: "valid" | "risky" | "invalid" | "none";
  funded: boolean;
  funding_round: string | null;
  funding_amount: string | null;
  need_summary: string;
  buying_signals: BuyingSignal[];
  reason: string;
  service_match: string;
  score: number;
  tier: "A" | "B" | "C";
  source: "product_hunt" | "techcrunch" | "hacker_news";
  source_url: string;
  signal_date: string;
  status: "new" | "ready" | "queued" | "sent" | "replied" | "skip";
  created_at: string;
}

interface CampaignOption {
  id: string;
  name: string;
  type: string;
  status: string;
  defaultBuyerPersonaName: string | null;
}

interface ScraperRun {
  id: string;
  job_type: string;
  trigger_type: "cron" | "manual";
  started_at: string;
  finished_at: string | null;
  status: "running" | "completed" | "failed";
  items_fetched: number;
  items_new: number;
  items_classified: number;
  leads_created: number;
  leads_skipped_dedupe: number;
  errors: string[];
}

interface QueuedScraperJob {
  id: string;
  task_name: string;
  locked_at: string | null;
  last_error: string | null;
  run_at: string;
}

interface RunsStatusResponse {
  runs: ScraperRun[];
  pendingRawCount: number;
  queuedJobs: QueuedScraperJob[];
  summary: {
    totalLeads: number;
    tierA: number;
    tierB: number;
    readyCount: number;
    created24h: number;
  };
}

const SOURCE_LABELS: Record<ScraperLead["source"], string> = {
  product_hunt: "Product Hunt",
  techcrunch: "TechCrunch",
  hacker_news: "Hacker News",
};

const TIER_STYLES: Record<ScraperLead["tier"], string> = {
  A: "bg-emerald-100 text-emerald-800 border-emerald-300",
  B: "bg-sky-100 text-sky-800 border-sky-300",
  C: "bg-slate-100 text-slate-700 border-slate-300",
};

const EMAIL_STATUS_STYLES: Record<ScraperLead["email_status"], string> = {
  valid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  risky: "bg-amber-50 text-amber-700 border-amber-200",
  invalid: "bg-rose-50 text-rose-700 border-rose-200",
  none: "bg-slate-50 text-slate-500 border-slate-200",
};

export default function ScraperLeadsPage() {
  const [leads, setLeads] = useState<ScraperLead[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [campaigns, setCampaigns] = useState<CampaignOption[]>([]);
  const [runsData, setRunsData] = useState<RunsStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [bannerMessage, setBannerMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Filters
  const [tierFilter, setTierFilter] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [fundedOnly, setFundedOnly] = useState(false);
  const [hasEmailOnly, setHasEmailOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Instant Scrape Controls
  const [scrapeSource, setScrapeSource] = useState<
    "all" | "techcrunch" | "hacker_news" | "product_hunt"
  >("all");
  const [hnStream, setHnStream] = useState<
    "all" | "seeking_freelancer" | "who_is_hiring" | "show_hn"
  >("all");
  const [runPipelineNow, setRunPipelineNow] = useState(true);
  const [isTriggering, setIsTriggering] = useState(false);

  // Selection & Modals
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showPushModal, setShowPushModal] = useState(false);
  const [targetCampaignId, setTargetCampaignId] = useState("");
  const [isPushing, setIsPushing] = useState(false);

  const [inspectLead, setInspectLead] = useState<ScraperLead | null>(null);
  const [editEmail, setEditEmail] = useState("");
  const [editNeed, setEditNeed] = useState("");
  const [editReason, setEditReason] = useState("");
  const [editStatus, setEditStatus] =
    useState<ScraperLead["status"]>("ready");
  const [isSavingLead, setIsSavingLead] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (tierFilter) {qs.set("tier", tierFilter);}
      if (sourceFilter) {qs.set("source", sourceFilter);}
      if (statusFilter) {qs.set("status", statusFilter);}
      if (fundedOnly) {qs.set("funded", "true");}
      if (hasEmailOnly) {qs.set("hasEmail", "true");}
      if (search.trim()) {qs.set("search", search.trim());}
      qs.set("page", String(page));
      qs.set("limit", "25");

      const res = await fetch(`/api/scraper/leads?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to load scraper leads");
      }

      setLeads(data.leads || []);
      setTotalCount(data.totalCount || 0);
      setCampaigns(data.campaigns || []);
      if (!targetCampaignId && data.campaigns?.[0]?.id) {
        setTargetCampaignId(data.campaigns[0].id);
      }
    } catch (err) {
      setBannerMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load leads",
      });
    } finally {
      setLoading(false);
    }
  }, [
    tierFilter,
    sourceFilter,
    statusFilter,
    fundedOnly,
    hasEmailOnly,
    search,
    page,
    targetCampaignId,
  ]);

  const fetchRunsStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/scraper/runs");
      if (!res.ok) {return;}
      const data: RunsStatusResponse = await res.json();
      setRunsData(data);
    } catch {
      // Non-fatal background poll
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    fetchRunsStatus();
  }, [fetchRunsStatus]);

  // Poll every 3s while a Graphile job is pending/locked or any run is currently executing
  useEffect(() => {
    const hasActiveRun =
      runsData?.runs?.some((r) => r.status === "running") ||
      (runsData?.queuedJobs?.length ?? 0) > 0;
    if (!hasActiveRun) {return;}

    const timer = setInterval(() => {
      fetchRunsStatus();
      fetchLeads();
    }, 3000);
    return () => clearInterval(timer);
  }, [runsData, fetchRunsStatus, fetchLeads]);

  const handleInstantScrape = async (
    mode: "collect_and_process" | "pipeline_only",
  ) => {
    setIsTriggering(true);
    setBannerMessage(null);
    try {
      const body =
        mode === "pipeline_only"
          ? { mode: "pipeline_only" }
          : {
              mode: "collect_and_process",
              source: scrapeSource,
              streams:
                scrapeSource === "hacker_news" && hnStream !== "all"
                  ? [hnStream]
                  : undefined,
              maxItems: 30,
              runPipelineNow,
            };

      const res = await fetch("/api/scraper/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to enqueue instant scrape");
      }

      setBannerMessage({
        type: "success",
        text:
          mode === "pipeline_only"
            ? `Queued classifier pipeline (${data.jobKey}). Watch live status below; ensure queue-service is running.`
            : `Queued instant scrape for ${scrapeSource} (${data.jobKey}). Results will populate automatically below once queue-service processes it.`,
      });
      await fetchRunsStatus();
    } catch (err) {
      setBannerMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to trigger instant scrape",
      });
    } finally {
      setIsTriggering(false);
    }
  };

  const handleQuickStatus = async (
    leadId: string,
    status: ScraperLead["status"],
  ) => {
    try {
      const res = await fetch(`/api/scraper/leads/${leadId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.message || "Failed to update lead status");
      }
      await fetchLeads();
      await fetchRunsStatus();
    } catch (err) {
      setBannerMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update status",
      });
    }
  };

  const openInspect = (lead: ScraperLead) => {
    setInspectLead(lead);
    setEditEmail(lead.email || "");
    setEditNeed(lead.need_summary);
    setEditReason(lead.reason);
    setEditStatus(lead.status);
  };

  const handleSaveInspect = async () => {
    if (!inspectLead) {return;}
    setIsSavingLead(true);
    try {
      const res = await fetch(`/api/scraper/leads/${inspectLead.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: editEmail.trim() ? editEmail.trim() : null,
          need_summary: editNeed,
          reason: editReason,
          status: editStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to save lead");
      }
      setInspectLead(null);
      await fetchLeads();
    } catch (err) {
      setBannerMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save changes",
      });
    } finally {
      setIsSavingLead(false);
    }
  };

  const handlePushToCampaign = async () => {
    if (selectedIds.size === 0 || !targetCampaignId) {return;}
    setIsPushing(true);
    try {
      const res = await fetch("/api/scraper/leads/push-to-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadIds: Array.from(selectedIds),
          campaignId: targetCampaignId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to push leads to campaign");
      }
      setShowPushModal(false);
      setSelectedIds(new Set());
      setBannerMessage({
        type: "success",
        text: `Pushed ${data.pushed} lead(s) to campaign${data.skippedNoEmail ? ` (${data.skippedNoEmail} skipped due to missing/invalid email)` : ""}.`,
      });
      await fetchLeads();
      await fetchRunsStatus();
    } catch (err) {
      setBannerMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to push leads",
      });
    } finally {
      setIsPushing(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {next.delete(id);}
      else {next.add(id);}
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === leads.length && leads.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(leads.map((l) => l.id)));
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header & Summary */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Radar className="h-6 w-6 text-indigo-600" />
            Buying-Signal Scraper Leads
          </h1>
          <p className="text-sm text-slate-600">
            Ranked startups from TechCrunch, Hacker News, and Product Hunt
            showing active build, AI, or MVP buying intent.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="rounded-lg border bg-white px-3 py-2">
            <span className="text-slate-500">Total:</span>{" "}
            <span className="font-semibold">
              {runsData?.summary.totalLeads ?? 0}
            </span>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
            <span className="text-emerald-700">Tier A:</span>{" "}
            <span className="font-semibold text-emerald-900">
              {runsData?.summary.tierA ?? 0}
            </span>
          </div>
          <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2">
            <span className="text-sky-700">Ready:</span>{" "}
            <span className="font-semibold text-sky-900">
              {runsData?.summary.readyCount ?? 0}
            </span>
          </div>
          <div className="rounded-lg border bg-white px-3 py-2">
            <span className="text-slate-500">Last 24h:</span>{" "}
            <span className="font-semibold">
              {runsData?.summary.created24h ?? 0}
            </span>
          </div>
        </div>
      </div>

      {bannerMessage && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
            bannerMessage.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {bannerMessage.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{bannerMessage.text}</span>
        </div>
      )}

      {/* Instant Scrape Testing Card */}
      <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Instant Scrape (On-Demand Test)
            </h2>
            <p className="text-xs text-slate-500">
              Trigger collection and classification right now without waiting
              for scheduled cron times (bypasses SCRAPER_ENABLED).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={scrapeSource}
              onChange={(e) =>
                setScrapeSource(
                  e.target.value as
                    | "all"
                    | "techcrunch"
                    | "hacker_news"
                    | "product_hunt",
                )
              }
              className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="all">All Sources</option>
              <option value="techcrunch">TechCrunch RSS</option>
              <option value="hacker_news">Hacker News</option>
              <option value="product_hunt">Product Hunt</option>
            </select>

            {scrapeSource === "hacker_news" && (
              <select
                value={hnStream}
                onChange={(e) =>
                  setHnStream(
                    e.target.value as
                      | "all"
                      | "seeking_freelancer"
                      | "who_is_hiring"
                      | "show_hn",
                  )
                }
                className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="all">All HN Streams</option>
                <option value="seeking_freelancer">Seeking Freelancer</option>
                <option value="who_is_hiring">Who Is Hiring</option>
                <option value="show_hn">Show HN (14d)</option>
              </select>
            )}

            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={runPipelineNow}
                onChange={(e) => setRunPipelineNow(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Classify & score immediately
            </label>

            <Button
              onClick={() => handleInstantScrape("collect_and_process")}
              disabled={isTriggering}
              className="gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isTriggering ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              Instant Scrape Now
            </Button>

            {(runsData?.pendingRawCount ?? 0) > 0 && (
              <Button
                variant="outline"
                onClick={() => handleInstantScrape("pipeline_only")}
                disabled={isTriggering}
                className="gap-2"
              >
                Process Pending Raw ({runsData?.pendingRawCount})
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                fetchRunsStatus();
                fetchLeads();
              }}
              className="gap-1 text-slate-600"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Live Queue + Recent Runs Strip */}
        {(runsData?.queuedJobs?.length || runsData?.runs?.length) ? (
          <div className="mt-4 border-t border-slate-100 pt-3">
            {runsData.queuedJobs.length > 0 && (
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-indigo-700">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className="font-medium">
                  Active Graphile Worker queue ({runsData.queuedJobs.length}):
                </span>
                {runsData.queuedJobs.slice(0, 3).map((job) => (
                  <span
                    key={job.id}
                    className="rounded border border-indigo-200 bg-indigo-50 px-2 py-0.5"
                  >
                    {job.task_name} {job.locked_at ? "(running)" : "(pending)"}
                    {job.last_error ? ` - err: ${job.last_error}` : ""}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {runsData.runs.slice(0, 6).map((run) => (
                <div
                  key={run.id}
                  className="flex items-center gap-2 rounded-md border bg-slate-50 px-2.5 py-1 text-xs"
                >
                  <span className="font-medium text-slate-800">
                    {run.job_type}
                  </span>
                  <span className="rounded bg-slate-200 px-1 text-[10px] uppercase text-slate-700">
                    {run.trigger_type}
                  </span>
                  <span
                    className={`font-medium ${
                      run.status === "completed"
                        ? "text-emerald-700"
                        : run.status === "failed"
                          ? "text-rose-700"
                          : "text-amber-700"
                    }`}
                  >
                    {run.status}
                  </span>
                  <span className="text-slate-500">
                    {run.job_type === "pipeline"
                      ? `${run.items_classified} cls / ${run.leads_created} leads`
                      : `${run.items_fetched} fetched / ${run.items_new} new`}
                  </span>
                  {Array.isArray(run.errors) && run.errors.length > 0 && (
                    <span
                      title={run.errors.join("\n")}
                      className="max-w-[200px] truncate text-rose-600"
                    >
                      ({run.errors[0]})
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Filters & Bulk Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search company, domain, email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-9 w-60 pl-8 text-sm"
            />
          </div>

          <select
            value={tierFilter}
            onChange={(e) => {
              setTierFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm"
          >
            <option value="">All Tiers</option>
            <option value="A">Tier A (70+)</option>
            <option value="B">Tier B (45-69)</option>
            <option value="C">Tier C (&lt;45)</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm"
          >
            <option value="">All Sources</option>
            <option value="hacker_news">Hacker News</option>
            <option value="techcrunch">TechCrunch</option>
            <option value="product_hunt">Product Hunt</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="ready">Ready</option>
            <option value="new">New</option>
            <option value="queued">Queued</option>
            <option value="sent">Sent</option>
            <option value="replied">Replied</option>
            <option value="skip">Skipped</option>
          </select>

          <label className="flex items-center gap-1.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={fundedOnly}
              onChange={(e) => {
                setFundedOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-slate-300"
            />
            Funded
          </label>

          <label className="flex items-center gap-1.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={hasEmailOnly}
              onChange={(e) => {
                setHasEmailOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-slate-300"
            />
            Has Email
          </label>
        </div>

        <Button
          disabled={selectedIds.size === 0 || campaigns.length === 0}
          onClick={() => setShowPushModal(true)}
          className="gap-2"
        >
          <Send className="h-4 w-4" />
          Push to Campaign ({selectedIds.size})
        </Button>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">
                  <input
                    type="checkbox"
                    checked={
                      leads.length > 0 && selectedIds.size === leads.length
                    }
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                </th>
                <th className="p-3">Score</th>
                <th className="p-3">Company</th>
                <th className="p-3">Decision Maker & Email</th>
                <th className="p-3">Need Summary & Hook</th>
                <th className="p-3">Source</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    Loading leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-500">
                    No scraped leads match your filters yet. Click{" "}
                    <span className="font-medium text-indigo-600">
                      Instant Scrape Now
                    </span>{" "}
                    above to test collecting and classifying live leads.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="p-3 align-top">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(lead.id)}
                        onChange={() => toggleSelect(lead.id)}
                        className="mt-1 h-4 w-4 rounded border-slate-300"
                      />
                    </td>
                    <td className="p-3 align-top">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex rounded border px-1.5 py-0.5 text-xs font-bold ${TIER_STYLES[lead.tier]}`}
                        >
                          {lead.tier}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {lead.score}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {lead.service_match}
                      </div>
                    </td>
                    <td className="p-3 align-top">
                      <div className="font-semibold text-slate-900">
                        {lead.company_name}
                      </div>
                      {lead.domain && (
                        <a
                          href={`https://${lead.domain}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-indigo-600 hover:underline"
                        >
                          {lead.domain}
                        </a>
                      )}
                      {lead.funded && (
                        <div className="mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                          {[lead.funding_round, lead.funding_amount]
                            .filter(Boolean)
                            .join(" ") || "Funded"}
                        </div>
                      )}
                    </td>
                    <td className="p-3 align-top">
                      <div className="font-medium text-slate-900">
                        {[lead.first_name, lead.last_name]
                          .filter(Boolean)
                          .join(" ") || "Unknown contact"}
                      </div>
                      {lead.role && (
                        <div className="text-xs text-slate-500">
                          {lead.role}
                        </div>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {lead.email ? (
                          <span className="text-xs font-mono text-slate-800">
                            {lead.email}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No email
                          </span>
                        )}
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase ${EMAIL_STATUS_STYLES[lead.email_status]}`}
                        >
                          {lead.email_status}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        {lead.linkedin_url && (
                          <a
                            href={lead.linkedin_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-sky-700 hover:underline"
                          >
                            LinkedIn <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {lead.linkedin_search_url && (
                          <a
                            href={lead.linkedin_search_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-slate-600 hover:underline"
                          >
                            Find on LinkedIn{" "}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="max-w-xs p-3 align-top">
                      <p className="text-xs font-medium text-slate-800">
                        {lead.need_summary}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                        Hook: {lead.reason}
                      </p>
                    </td>
                    <td className="p-3 align-top">
                      <a
                        href={lead.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                      >
                        {SOURCE_LABELS[lead.source]}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <div className="mt-1 text-[11px] text-slate-400">
                        {new Date(lead.signal_date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="p-3 align-top">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-800">
                        {lead.status}
                      </span>
                    </td>
                    <td className="p-3 text-right align-top">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openInspect(lead)}
                        >
                          Edit
                        </Button>
                        {lead.status !== "ready" && lead.status !== "queued" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleQuickStatus(lead.id, "ready")}
                          >
                            Ready
                          </Button>
                        )}
                        {lead.status !== "skip" && lead.status !== "queued" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleQuickStatus(lead.id, "skip")}
                          >
                            Skip
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalCount > 25 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-slate-600">
            <span>
              Page {page} of {Math.ceil(totalCount / 25)} ({totalCount} total)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= Math.ceil(totalCount / 25)}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Push to Campaign Modal */}
      <Dialog open={showPushModal} onOpenChange={setShowPushModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Push {selectedIds.size} Lead(s) to Campaign</DialogTitle>
            <DialogDescription>
              Leads with valid or risky emails will be synced into Contacts,
              CRM Leads, and queued inside the selected campaign.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <label className="block text-sm font-medium text-slate-700">
              Target Campaign
            </label>
            <select
              value={targetCampaignId}
              onChange={(e) => setTargetCampaignId(e.target.value)}
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.status})
                </option>
              ))}
            </select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPushModal(false)}>
              Cancel
            </Button>
            <Button onClick={handlePushToCampaign} disabled={isPushing}>
              {isPushing ? "Pushing..." : "Confirm Push"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Inspect & Edit Lead Modal */}
      <Dialog
        open={Boolean(inspectLead)}
        onOpenChange={(open) => {
          if (!open) {setInspectLead(null);}
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{inspectLead?.company_name}</DialogTitle>
            <DialogDescription>
              Review buying signals, update missing email after LinkedIn lookup,
              or refine the outreach hook.
            </DialogDescription>
          </DialogHeader>
          {inspectLead && (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-1.5">
                {inspectLead.buying_signals?.map((sig) => (
                  <span
                    key={sig.code}
                    className="rounded border bg-slate-50 px-2 py-0.5 text-xs"
                  >
                    {sig.label} ({sig.points > 0 ? `+${sig.points}` : sig.points}
                    )
                  </span>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Decision Maker Email
                </label>
                <Input
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="founder@company.com"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Need Summary
                </label>
                <textarea
                  value={editNeed}
                  onChange={(e) => setEditNeed(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Outreach Hook (reason)
                </label>
                <textarea
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as ScraperLead["status"])
                  }
                  className="h-9 w-full rounded-md border border-slate-300 bg-white px-2.5 text-sm"
                >
                  <option value="new">New</option>
                  <option value="ready">Ready</option>
                  <option value="skip">Skip</option>
                </select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setInspectLead(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveInspect} disabled={isSavingLead}>
              {isSavingLead ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

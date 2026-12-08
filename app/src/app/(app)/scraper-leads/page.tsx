"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Checkbox } from "@/client/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Input } from "@/client/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { Textarea } from "@/client/components/ui/textarea";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Pencil,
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

const TIER_BADGE_CLASSES: Record<ScraperLead["tier"], string> = {
  A: "bg-blue-950/80 text-blue-300 border-blue-800/80",
  B: "bg-sky-950/80 text-sky-300 border-sky-800/80",
  C: "bg-zinc-800 text-zinc-300 border-zinc-700",
};

const EMAIL_STATUS_BADGE_CLASSES: Record<ScraperLead["email_status"], string> = {
  valid: "bg-blue-950/80 text-blue-300 border-blue-800/80",
  risky: "bg-amber-950/80 text-amber-300 border-amber-800/80",
  invalid: "bg-rose-950/80 text-rose-300 border-rose-800/80",
  none: "bg-zinc-800 text-zinc-400 border-zinc-700",
};

const LEAD_STATUS_BADGE_CLASSES: Record<ScraperLead["status"], string> = {
  new: "bg-zinc-800 text-zinc-200 border-zinc-700",
  ready: "bg-blue-950/80 text-blue-300 border-blue-800/80",
  queued: "bg-indigo-950/80 text-indigo-300 border-indigo-800/80",
  sent: "bg-blue-950/80 text-blue-300 border-blue-800/80",
  replied: "bg-purple-950/80 text-purple-300 border-purple-800/80",
  skip: "bg-zinc-900 text-zinc-500 border-zinc-800",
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

  // Filters (default to "active" = New & Ready unpushed leads)
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [fundedOnly, setFundedOnly] = useState(false);
  const [hasEmailOnly, setHasEmailOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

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

  const fetchLeads = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent ?? false;
      if (!silent) {
        setLoading(true);
      }
      try {
        const qs = new URLSearchParams();
        if (tierFilter !== "all") {qs.set("tier", tierFilter);}
        if (sourceFilter !== "all") {qs.set("source", sourceFilter);}
        if (statusFilter !== "all") {qs.set("status", statusFilter);}
        if (fundedOnly) {qs.set("funded", "true");}
        if (hasEmailOnly) {qs.set("hasEmail", "true");}
        if (search.trim()) {qs.set("search", search.trim());}
        qs.set("page", String(page));
        qs.set("limit", String(pageSize));

        const res = await fetch(`/api/scraper/leads?${qs.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || "Failed to load scraper leads");
        }

        setLeads(data.leads || []);
        setTotalCount(data.totalCount || 0);
        setCampaigns(data.campaigns || []);
        if (data.campaigns?.[0]?.id) {
          setTargetCampaignId((prev) => prev || data.campaigns[0].id);
        }
      } catch (err) {
        if (!silent) {
          setBannerMessage({
            type: "error",
            text: err instanceof Error ? err.message : "Failed to load leads",
          });
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [
      tierFilter,
      sourceFilter,
      statusFilter,
      fundedOnly,
      hasEmailOnly,
      search,
      page,
      pageSize,
    ],
  );

  const fetchLeadsRef = useRef(fetchLeads);
  fetchLeadsRef.current = fetchLeads;
  const prevTotalLeadsRef = useRef<number | null>(null);
  const prevHasActiveRunRef = useRef(false);

  const fetchRunsStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/scraper/runs");
      if (!res.ok) {return;}
      const data: RunsStatusResponse = await res.json();
      setRunsData(data);

      const newTotal = data.summary?.totalLeads ?? 0;
      const nowActive =
        Boolean(data.runs?.some((r) => r.status === "running")) ||
        (data.queuedJobs?.length ?? 0) > 0;

      if (
        prevTotalLeadsRef.current !== null &&
        (newTotal !== prevTotalLeadsRef.current ||
          (prevHasActiveRunRef.current && !nowActive))
      ) {
        fetchLeadsRef.current({ silent: true });
      }

      prevTotalLeadsRef.current = newTotal;
      prevHasActiveRunRef.current = nowActive;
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

  const hasActiveRun =
    Boolean(runsData?.runs?.some((r) => r.status === "running")) ||
    (runsData?.queuedJobs?.length ?? 0) > 0;
  const pollCyclesRef = useRef(0);

  useEffect(() => {
    if (!hasActiveRun) {
      pollCyclesRef.current = 0;
      return;
    }

    const timer = setInterval(() => {
      pollCyclesRef.current += 1;
      if (pollCyclesRef.current > 40) {
        clearInterval(timer);
        return;
      }
      fetchRunsStatus();
    }, 3000);
    return () => clearInterval(timer);
  }, [hasActiveRun, fetchRunsStatus]);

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
            ? `Queued classifier pipeline (${data.jobKey}). Results will appear below automatically.`
            : `Queued instant scrape for ${scrapeSource} (${data.jobKey}). Results will appear below automatically.`,
      });
      pollCyclesRef.current = 0;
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
      await fetchLeads({ silent: true });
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
      await fetchLeads({ silent: true });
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
        text: `Pushed ${data.pushed} lead(s) to campaign (campaign total leads: ${data.updatedLeadCount ?? data.pushed})${data.skippedNoEmail ? `, ${data.skippedNoEmail} skipped due to missing/invalid email` : ""}.`,
      });
      await fetchLeads({ silent: true });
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

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="min-h-screen space-y-6 p-6 md:p-8 text-zinc-100">
      {/* Header & Summary */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-zinc-800 pb-5">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-white">
            <Radar className="h-6 w-6 text-indigo-400" />
            Buying-Signal Scraper Leads
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Ranked startups from TechCrunch, Hacker News, and Product Hunt
            showing active build, AI, or MVP buying intent.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2">
            <span className="text-zinc-400">Total:</span>{" "}
            <span className="font-semibold text-white">
              {runsData?.summary.totalLeads ?? 0}
            </span>
          </div>
          <div className="rounded-lg border border-blue-800/70 bg-blue-950/60 px-3.5 py-2">
            <span className="text-blue-300">Tier A:</span>{" "}
            <span className="font-semibold text-blue-200">
              {runsData?.summary.tierA ?? 0}
            </span>
          </div>
          <div className="rounded-lg border border-sky-800/70 bg-sky-950/60 px-3.5 py-2">
            <span className="text-sky-300">Ready:</span>{" "}
            <span className="font-semibold text-sky-200">
              {runsData?.summary.readyCount ?? 0}
            </span>
          </div>
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2">
            <span className="text-zinc-400">Last 24h:</span>{" "}
            <span className="font-semibold text-white">
              {runsData?.summary.created24h ?? 0}
            </span>
          </div>
        </div>
      </div>

      {bannerMessage && (
        <div
          className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm ${
            bannerMessage.type === "error"
              ? "border-rose-800/80 bg-rose-950/60 text-rose-200"
              : "border-blue-800/80 bg-blue-950/60 text-blue-200"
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

      {/* Instant Scrape Card */}
      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base text-white">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Instant Scrape (On-Demand Test)
              </CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                Trigger collection and classification right now without waiting
                for scheduled cron times (bypasses SCRAPER_ENABLED).
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={scrapeSource}
                onValueChange={(v) =>
                  setScrapeSource(
                    v as "all" | "techcrunch" | "hacker_news" | "product_hunt",
                  )
                }
              >
                <SelectTrigger className="w-40 bg-zinc-900 border-zinc-700 text-zinc-200">
                  <SelectValue placeholder="All Sources" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="techcrunch">TechCrunch RSS</SelectItem>
                  <SelectItem value="hacker_news">Hacker News</SelectItem>
                  <SelectItem value="product_hunt">Product Hunt</SelectItem>
                </SelectContent>
              </Select>

              {scrapeSource === "hacker_news" && (
                <Select
                  value={hnStream}
                  onValueChange={(v) =>
                    setHnStream(
                      v as
                        | "all"
                        | "seeking_freelancer"
                        | "who_is_hiring"
                        | "show_hn",
                    )
                  }
                >
                  <SelectTrigger className="w-44 bg-zinc-900 border-zinc-700 text-zinc-200">
                    <SelectValue placeholder="All HN Streams" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
                    <SelectItem value="all">All HN Streams</SelectItem>
                    <SelectItem value="seeking_freelancer">
                      Seeking Freelancer
                    </SelectItem>
                    <SelectItem value="who_is_hiring">Who Is Hiring</SelectItem>
                    <SelectItem value="show_hn">Show HN (14d)</SelectItem>
                  </SelectContent>
                </Select>
              )}

              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <Checkbox
                  checked={runPipelineNow}
                  onCheckedChange={(checked) =>
                    setRunPipelineNow(Boolean(checked))
                  }
                />
                Classify & score immediately
              </label>

              <Button
                onClick={() => handleInstantScrape("collect_and_process")}
                disabled={isTriggering}
                className="gap-2 bg-indigo-600 text-white hover:bg-indigo-500"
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
                  className="gap-2 border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
                >
                  Process Pending Raw ({runsData?.pendingRawCount})
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  fetchRunsStatus();
                  fetchLeads({ silent: true });
                }}
                className="gap-1.5 border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        {(runsData?.queuedJobs?.length || runsData?.runs?.length) ? (
          <CardContent className="border-t border-zinc-800/80 pt-3">
            {runsData.queuedJobs.length > 0 && (
              <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs text-indigo-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className="font-medium">
                  Active Graphile Worker queue ({runsData.queuedJobs.length}):
                </span>
                {runsData.queuedJobs.slice(0, 3).map((job) => (
                  <Badge
                    key={job.id}
                    className="border-indigo-800/80 bg-indigo-950/70 text-indigo-200 font-normal"
                  >
                    {job.task_name} {job.locked_at ? "(running)" : "(pending)"}
                    {job.last_error ? ` - err: ${job.last_error}` : ""}
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {runsData.runs.slice(0, 6).map((run) => (
                <div
                  key={run.id}
                  className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950/70 px-2.5 py-1 text-xs"
                >
                  <span className="font-medium text-zinc-200">
                    {run.job_type}
                  </span>
                  <Badge
                    variant="secondary"
                    className="h-4 px-1.5 text-[10px] uppercase bg-zinc-800 text-zinc-300"
                  >
                    {run.trigger_type}
                  </Badge>
                  <span
                    className={`font-medium ${
                      run.status === "completed"
                        ? "text-blue-400"
                        : run.status === "failed"
                          ? "text-rose-400"
                          : "text-amber-400"
                    }`}
                  >
                    {run.status}
                  </span>
                  <span className="text-zinc-400">
                    {run.job_type === "pipeline"
                      ? `${run.items_classified} cls / ${run.leads_created} leads`
                      : `${run.items_fetched} fetched / ${run.items_new} new`}
                  </span>
                  {Array.isArray(run.errors) && run.errors.length > 0 && (
                    <span
                      title={run.errors.join("\n")}
                      className="max-w-[220px] truncate text-rose-400"
                    >
                      ({run.errors[0]})
                    </span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        ) : null}
      </Card>

      {/* Filters & Bulk Push Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              placeholder="Search company, domain, email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 bg-zinc-900 border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus-visible:ring-zinc-700"
            />
          </div>

          <Select
            value={tierFilter}
            onValueChange={(v) => {
              setTierFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-32 bg-zinc-900 border-zinc-800 text-xs text-zinc-200">
              <SelectValue placeholder="All Tiers" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
              <SelectItem value="all">All Tiers</SelectItem>
              <SelectItem value="A">Tier A (70+)</SelectItem>
              <SelectItem value="B">Tier B (45-69)</SelectItem>
              <SelectItem value="C">Tier C (&lt;45)</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sourceFilter}
            onValueChange={(v) => {
              setSourceFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-36 bg-zinc-900 border-zinc-800 text-xs text-zinc-200">
              <SelectValue placeholder="All Sources" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
              <SelectItem value="all">All Sources</SelectItem>
              <SelectItem value="hacker_news">Hacker News</SelectItem>
              <SelectItem value="techcrunch">TechCrunch</SelectItem>
              <SelectItem value="product_hunt">Product Hunt</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-44 bg-zinc-900 border-zinc-800 text-xs text-zinc-200">
              <SelectValue placeholder="Unpushed (New/Ready)" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
              <SelectItem value="active">Unpushed (New/Ready)</SelectItem>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="ready">Ready</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="queued">Queued (Pushed)</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="replied">Replied</SelectItem>
              <SelectItem value="skip">Skipped</SelectItem>
            </SelectContent>
          </Select>

          <label className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-300 cursor-pointer">
            <Checkbox
              checked={fundedOnly}
              onCheckedChange={(checked) => {
                setFundedOnly(Boolean(checked));
                setPage(1);
              }}
            />
            Funded
          </label>

          <label className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-300 cursor-pointer">
            <Checkbox
              checked={hasEmailOnly}
              onCheckedChange={(checked) => {
                setHasEmailOnly(Boolean(checked));
                setPage(1);
              }}
            />
            Has Email
          </label>
        </div>

        <Button
          disabled={selectedIds.size === 0 || campaigns.length === 0}
          onClick={() => setShowPushModal(true)}
          className="gap-2 bg-blue-600 text-white hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          <Send className="h-4 w-4" />
          Push to Campaign ({selectedIds.size})
        </Button>
      </div>

      {/* Common Table matching Queue Monitor style */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-zinc-950/80 border-b border-zinc-800">
            <TableRow className="hover:bg-transparent border-zinc-800">
              <TableHead className="w-10">
                <Checkbox
                  checked={
                    leads.length > 0 && selectedIds.size === leads.length
                  }
                  onCheckedChange={toggleSelectAll}
                />
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Score
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Company
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Decision Maker & Email
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Need Summary & Hook
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Source
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Status
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={8}
                  className="py-12 text-center text-zinc-400 text-sm"
                >
                  Loading scraped leads...
                </TableCell>
              </TableRow>
            ) : leads.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={8}
                  className="py-12 text-center text-zinc-400 text-sm"
                >
                  No scraped leads match your filters yet. Click{" "}
                  <span className="font-medium text-indigo-400">
                    Instant Scrape Now
                  </span>{" "}
                  above to test collecting and classifying live leads.
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <TableRow
                  key={lead.id}
                  className="border-b border-zinc-800/60 hover:bg-zinc-800/40 transition-colors"
                >
                  <TableCell className="align-top">
                    <Checkbox
                      checked={selectedIds.has(lead.id)}
                      onCheckedChange={() => toggleSelect(lead.id)}
                      className="mt-1"
                    />
                  </TableCell>

                  <TableCell className="align-top">
                    <div className="flex items-center gap-2">
                      <Badge
                        className={`font-semibold ${TIER_BADGE_CLASSES[lead.tier]}`}
                      >
                        {lead.tier}
                      </Badge>
                      <span className="font-semibold text-white">
                        {lead.score}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-zinc-400">
                      {lead.service_match}
                    </div>
                  </TableCell>

                  <TableCell className="align-top">
                    <div className="font-semibold text-zinc-100">
                      {lead.company_name}
                    </div>
                    {lead.domain && (
                      <a
                        href={`https://${lead.domain}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline"
                      >
                        {lead.domain}
                      </a>
                    )}
                    {lead.funded && (
                      <div className="mt-1.5">
                        <Badge className="border-amber-800/70 bg-amber-950/60 text-amber-300 text-[10px] font-normal">
                          {[lead.funding_round, lead.funding_amount]
                            .filter(Boolean)
                            .join(" ") || "Funded"}
                        </Badge>
                      </div>
                    )}
                  </TableCell>

                  <TableCell className="align-top">
                    <div className="font-medium text-zinc-100">
                      {[lead.first_name, lead.last_name]
                        .filter(Boolean)
                        .join(" ") || "Unknown contact"}
                    </div>
                    {lead.role && (
                      <div className="text-xs text-zinc-400">{lead.role}</div>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {lead.email ? (
                        <span className="text-xs font-mono text-zinc-200">
                          {lead.email}
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-500">No email</span>
                      )}
                      <Badge
                        className={`px-1.5 py-0 text-[10px] uppercase ${EMAIL_STATUS_BADGE_CLASSES[lead.email_status]}`}
                      >
                        {lead.email_status}
                      </Badge>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2.5 text-xs">
                      {lead.linkedin_url && (
                        <a
                          href={lead.linkedin_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-sky-400 hover:underline"
                        >
                          LinkedIn <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {lead.linkedin_search_url && (
                        <a
                          href={lead.linkedin_search_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-zinc-400 hover:text-zinc-200 hover:underline"
                        >
                          Find on LinkedIn <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="max-w-xs align-top">
                    <p className="text-xs font-medium text-zinc-200">
                      {lead.need_summary}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                      Hook: {lead.reason}
                    </p>
                  </TableCell>

                  <TableCell className="align-top">
                    <a
                      href={lead.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300 hover:underline"
                    >
                      {SOURCE_LABELS[lead.source]}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <div className="mt-1 text-[11px] text-zinc-500">
                      {new Date(lead.signal_date).toLocaleDateString()}
                    </div>
                  </TableCell>

                  <TableCell className="align-top">
                    <Badge
                      className={`capitalize font-normal ${LEAD_STATUS_BADGE_CLASSES[lead.status]}`}
                    >
                      {lead.status}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right align-top">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openInspect(lead)}
                        className="h-7 px-2 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                      >
                        <Pencil className="mr-1 h-3 w-3" />
                        Edit
                      </Button>
                      {lead.status !== "ready" && lead.status !== "queued" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleQuickStatus(lead.id, "ready")}
                          className="h-7 px-2 text-blue-400 hover:bg-blue-950/50 hover:text-blue-300"
                        >
                          Ready
                        </Button>
                      )}
                      {lead.status !== "skip" && lead.status !== "queued" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleQuickStatus(lead.id, "skip")}
                          className="h-7 px-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                        >
                          Skip
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {totalCount > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-zinc-800 px-4 py-3 bg-zinc-950/40 text-xs text-zinc-400">
            <span>
              Showing {leads.length} of {totalCount} lead(s) (Page {page} of{" "}
              {totalPages})
            </span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span>Rows:</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) => {
                    setPageSize(Number(v));
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-7 w-20 bg-zinc-900 border-zinc-700 text-xs text-zinc-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="h-7 px-2 border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="h-7 px-2 border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Push to Campaign Modal */}
      <Dialog open={showPushModal} onOpenChange={setShowPushModal}>
        <DialogContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-white">
              Push {selectedIds.size} Lead(s) to Campaign
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Leads with valid or risky emails will be synced into Contacts,
              CRM Leads, and queued inside the selected campaign.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <label className="block text-sm font-medium text-zinc-300">
              Target Campaign
            </label>
            <Select
              value={targetCampaignId}
              onValueChange={setTargetCampaignId}
            >
              <SelectTrigger className="bg-zinc-950 border-zinc-700 text-zinc-100">
                <SelectValue placeholder="Select a campaign" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
                {campaigns.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} ({c.status})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowPushModal(false)}
              className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePushToCampaign}
              disabled={isPushing}
              className="bg-blue-600 text-white hover:bg-blue-500"
            >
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
        <DialogContent className="max-w-lg border-zinc-800 bg-zinc-900 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-white">
              {inspectLead?.company_name}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Review buying signals, update missing email after LinkedIn lookup,
              or refine the outreach hook.
            </DialogDescription>
          </DialogHeader>
          {inspectLead && (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-1.5">
                {inspectLead.buying_signals?.map((sig) => (
                  <Badge
                    key={sig.code}
                    variant="outline"
                    className="border-zinc-700 bg-zinc-950 text-zinc-300 font-normal"
                  >
                    {sig.label} ({sig.points > 0 ? `+${sig.points}` : sig.points}
                    )
                  </Badge>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Decision Maker Email
                </label>
                <Input
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="founder@company.com"
                  className="bg-zinc-950 border-zinc-700 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Need Summary
                </label>
                <Textarea
                  value={editNeed}
                  onChange={(e) => setEditNeed(e.target.value)}
                  rows={2}
                  className="bg-zinc-950 border-zinc-700 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Outreach Hook (reason)
                </label>
                <Textarea
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  rows={2}
                  className="bg-zinc-950 border-zinc-700 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  Status
                </label>
                <Select
                  value={editStatus}
                  onValueChange={(v) =>
                    setEditStatus(v as ScraperLead["status"])
                  }
                >
                  <SelectTrigger className="bg-zinc-950 border-zinc-700 text-zinc-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="ready">Ready</SelectItem>
                    <SelectItem value="skip">Skip</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setInspectLead(null)}
              className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveInspect}
              disabled={isSavingLead}
              className="bg-indigo-600 text-white hover:bg-indigo-500"
            >
              {isSavingLead ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

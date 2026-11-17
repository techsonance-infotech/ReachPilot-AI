"use client";

import { useState, useEffect } from "react";
import { useUser } from "@/client/hooks/useUser";
import { Button } from "@/client/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { listApi } from "@/client/api/query-keys/list";
import { salesforceApi } from "@/client/api/query-keys/salesforce";
import { hubspotApi } from "@/client/api/query-keys/hubspot";
import {
  Rocket,
  Globe,
  Cloud,
  Briefcase,
  Check,
  Upload,
  ExternalLink,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";

interface SuppressionList {
  id: string;
  name: string;
  type: string;
  source: string;
}

export default function SuppressionListsPage() {
  const { user } = useUser();
  const currentWorkspace = user?.app_metadata?.current_workspace_id;
  const queryClient = useQueryClient();

  const [workspaceSuppressedLists, setWorkspaceSuppressedLists] = useState<
    string[]
  >([]);
  const [savedSuccessfully, setSavedSuccessfully] = useState(false);

  // Fetch all lists from different sources
  const { data: contactLists, isLoading: isContactListLoading } = useQuery(
    listApi.all("", "CONTACT"),
  );

  const { data: domainsLists, isLoading: isDomainListLoading } = useQuery(
    listApi.all("", "DOMAIN"),
  );

  const { data: salesforceCampaigns, isLoading: isSalesforceCampaignsLoading } =
    useQuery(salesforceApi.campaigns);

  const { data: hubspotContactLists, isLoading: isHubspotContactListLoading } =
    useQuery(hubspotApi.contactLists);

  // Fetch current suppression settings
  const { data: currentSettings, isLoading: isSettingsLoading } = useQuery({
    queryKey: ["suppression-settings", currentWorkspace],
    queryFn: async () => {
      if (!currentWorkspace) {
        return { workspaceSettings: [], campaignSettings: [] };
      }
      const response = await axios.get(
        `/api/settings/suppression-lists?workspace=${currentWorkspace}`,
      );
      return response.data;
    },
    enabled: !!currentWorkspace,
  });

  // Update settings when fetched
  useEffect(() => {
    if (currentSettings) {
      setWorkspaceSuppressedLists(currentSettings.workspaceSettings || []);
    }
  }, [currentSettings]);

  // Save suppression settings
  const { mutate: saveSettings, isPending: isSaving } = useMutation({
    mutationFn: async () => {
      if (!currentWorkspace) {
        return;
      }

      const response = await axios.post("/api/settings/suppression-lists", {
        workspace: currentWorkspace,
        workspaceSettings: workspaceSuppressedLists,
        campaignSettings: [], // Empty array as we're not using campaign settings
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["suppression-settings", currentWorkspace],
      });
      setSavedSuccessfully(true);
      setTimeout(() => setSavedSuccessfully(false), 3000);
    },
  });

  // Toggle workspace level list suppression
  const toggleWorkspaceList = (listId: string) => {
    setWorkspaceSuppressedLists((prev) => {
      return prev.includes(listId)
        ? prev.filter((id) => id !== listId)
        : [...prev, listId];
    });
  };

  // Organize lists by type and source
  const domainLists: SuppressionList[] =
    domainsLists?.map((list) => ({
      id: list.id,
      name: list.name,
      type: "Domain",
      source: "CSV",
    })) || [];

  const emailLists: SuppressionList[] = [
    ...(contactLists?.map((list) => ({
      id: list.id,
      name: list.name,
      type: "Email",
      source: "CSV",
    })) || []),
    ...(salesforceCampaigns?.map((campaign) => ({
      id: campaign.campaign_id,
      name: campaign.name,
      type: "Email",
      source: "Salesforce",
    })) || []),
    ...(hubspotContactLists?.map((list) => ({
      id: list.list_id.toString(),
      name: list.name,
      type: "Email",
      source: "Hubspot",
    })) || []),
  ];

  const isLoading =
    isContactListLoading ||
    isDomainListLoading ||
    isSalesforceCampaignsLoading ||
    isHubspotContactListLoading ||
    isSettingsLoading;

  return (
    <div className="mx-auto w-full max-w-4xl px-12 pb-12">
      {/* Instructions Section */}
      <div className="mb-8">
        <div className="mb-6 rounded-lg border border-blue-900/30 bg-blue-950/10 p-6">
          <h2 className="mb-4 flex items-center text-lg font-semibold text-blue-200">
            <Upload className="mr-2 h-5 w-5" />
            How to Add Suppression Lists
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Domain Suppression Instructions */}
            <div className="rounded-md border border-emerald-800 bg-emerald-950/30 p-4">
              <h3 className="mb-3 flex items-center text-base font-medium text-white">
                <Globe className="mr-2 h-4 w-4" />
                Domain Suppression
              </h3>
              <div className="space-y-2 text-sm text-zinc-300">
                <div className="flex items-start">
                  <span className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    1
                  </span>
                  <span>Upload a CSV with domains</span>
                </div>
                <div className="flex items-start">
                  <span className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    2
                  </span>
                  <span>Select that domain list below</span>
                </div>
                <div className="flex items-start">
                  <span className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    3
                  </span>
                  <span>Save your settings</span>
                </div>
              </div>
              <Link
                href="/settings/csv-import/domains"
                className="mt-3 inline-block">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-emerald-600 text-emerald-300 hover:bg-emerald-600/20">
                  <Upload className="mr-1 h-3 w-3" />
                  Upload Domain CSV
                  <ExternalLink className="ml-1 h-3 w-3" />
                </Button>
              </Link>
              <div className="mt-2 text-xs text-zinc-500">
                Settings → Import CSV → Import Domains
              </div>
            </div>

            {/* Email Suppression Instructions */}
            <div className="rounded-md border border-purple-800 bg-purple-950/30 p-4">
              <h3 className="mb-3 flex items-center text-base font-medium text-white">
                <Rocket className="mr-2 h-4 w-4" />
                Email Suppression
              </h3>
              <div className="space-y-2 text-sm text-zinc-300">
                <div className="flex items-start">
                  <span className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                    1
                  </span>
                  <span>Upload a CSV with emails</span>
                </div>
                <div className="flex items-start">
                  <span className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                    2
                  </span>
                  <span>Select that email list below</span>
                </div>
                <div className="flex items-start">
                  <span className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                    3
                  </span>
                  <span>Save your settings</span>
                </div>
              </div>
              <Link
                href="/settings/csv-import/contacts"
                className="mt-3 inline-block">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-purple-600 text-purple-300 hover:bg-purple-600/20">
                  <Upload className="mr-1 h-3 w-3" />
                  Upload Email CSV
                  <ExternalLink className="ml-1 h-3 w-3" />
                </Button>
              </Link>
              <div className="mt-2 text-xs text-zinc-500">
                Settings → Import CSV → Import Emails
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success notification */}
      {savedSuccessfully && (
        <div className="mb-6 flex items-center justify-center rounded-md border border-green-900/30 bg-green-950/20 p-3 text-green-400">
          <Check className="mr-2 h-5 w-5" />
          <span>Suppression lists saved successfully</span>
        </div>
      )}

      {/* Workspace Level Suppression */}
      <div className="mb-8">
        {isLoading ? (
          <div className="text-sm text-zinc-500">Loading lists...</div>
        ) : (
          <>
            {/* Domain Lists */}
            <div className="mb-8 rounded-md border border-zinc-800 p-6">
              <h2 className="mb-4 text-lg font-medium">
                Domain Suppression Lists
              </h2>
              <p className="mb-4 text-sm text-zinc-400">
                We'll not email to any email address that has domains with any
                of these lists in this workspace. For example, if you select a
                domain list containing "example.com", all email addresses with
                "@example.com" will be excluded from all campaigns.
              </p>

              {domainLists.length === 0 ? (
                <div className="text-sm text-zinc-500">
                  No domain lists available
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {[...domainLists]
                    .sort((a, b) => {
                      // Sort enabled items first
                      const aEnabled = workspaceSuppressedLists.includes(a.id);
                      const bEnabled = workspaceSuppressedLists.includes(b.id);
                      if (aEnabled && !bEnabled) {
                        return -1;
                      }
                      if (!aEnabled && bEnabled) {
                        return 1;
                      }
                      // If both have same enabled status, sort by name
                      return a.name.localeCompare(b.name);
                    })
                    .map((list) => (
                      <div
                        key={list.id}
                        className={`flex cursor-pointer items-center rounded-md border p-3 transition-colors ${
                          workspaceSuppressedLists.includes(list.id)
                            ? "border-green-600 bg-green-950/20"
                            : "border-zinc-800 hover:border-zinc-700"
                        } `}
                        onClick={() => toggleWorkspaceList(list.id)}>
                        <input
                          type="checkbox"
                          checked={workspaceSuppressedLists.includes(list.id)}
                          onChange={() => {}}
                          className="mr-3 h-4 w-4 rounded border-zinc-700"
                        />
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-zinc-400" />
                          <span className="text-sm text-white">
                            {list.name}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Email Lists */}
            <div className="mb-8 rounded-md border border-zinc-800 p-6">
              <h2 className="mb-4 text-lg font-medium">
                Email Suppression Lists
              </h2>
              <p className="mb-4 text-sm text-zinc-400">
                We'll not email to any individual email listed in any of these
                selected leads list. For example, if you select a list
                containing "john@example.com", that specific email address will
                be excluded from all campaigns.
              </p>

              {emailLists.length === 0 ? (
                <div className="text-sm text-zinc-500">
                  No email lists available
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {/* CSV Email Lists */}
                  {emailLists.filter((list) => list.source === "CSV").length >
                    0 && (
                    <div className="mb-4">
                      <div className="mb-2 flex items-center">
                        <Rocket className="h-5 w-5" />
                        <h3 className="text-md ml-2 font-medium">
                          CSV Email Lists
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                        {emailLists
                          .filter((list) => list.source === "CSV")
                          .sort((a, b) => {
                            // Sort enabled items first
                            const aEnabled = workspaceSuppressedLists.includes(
                              a.id,
                            );
                            const bEnabled = workspaceSuppressedLists.includes(
                              b.id,
                            );
                            if (aEnabled && !bEnabled) {
                              return -1;
                            }
                            if (!aEnabled && bEnabled) {
                              return 1;
                            }
                            // If both have same enabled status, sort by name
                            return a.name.localeCompare(b.name);
                          })
                          .map((list) => (
                            <div
                              key={list.id}
                              className={`flex cursor-pointer items-center rounded-md border p-3 transition-colors ${
                                workspaceSuppressedLists.includes(list.id)
                                  ? "border-green-600 bg-green-950/20"
                                  : "border-zinc-800 hover:border-zinc-700"
                              } `}
                              onClick={() => toggleWorkspaceList(list.id)}>
                              <input
                                type="checkbox"
                                checked={workspaceSuppressedLists.includes(
                                  list.id,
                                )}
                                onChange={() => {}}
                                className="mr-3 h-4 w-4 rounded border-zinc-700"
                              />
                              <span className="text-sm text-white">
                                {list.name}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Salesforce Lists */}
                  {emailLists.filter((list) => list.source === "Salesforce")
                    .length > 0 && (
                    <div className="mb-4">
                      <div className="mb-2 flex items-center">
                        <Cloud className="h-5 w-5" />
                        <h3 className="text-md ml-2 font-medium">
                          Salesforce Lists
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                        {emailLists
                          .filter((list) => list.source === "Salesforce")
                          .sort((a, b) => {
                            // Sort enabled items first
                            const aEnabled = workspaceSuppressedLists.includes(
                              a.id,
                            );
                            const bEnabled = workspaceSuppressedLists.includes(
                              b.id,
                            );
                            if (aEnabled && !bEnabled) {
                              return -1;
                            }
                            if (!aEnabled && bEnabled) {
                              return 1;
                            }
                            // If both have same enabled status, sort by name
                            return a.name.localeCompare(b.name);
                          })
                          .map((list) => (
                            <div
                              key={list.id}
                              className={`flex cursor-pointer items-center rounded-md border p-3 transition-colors ${
                                workspaceSuppressedLists.includes(list.id)
                                  ? "border-green-600 bg-green-950/20"
                                  : "border-zinc-800 hover:border-zinc-700"
                              } `}
                              onClick={() => toggleWorkspaceList(list.id)}>
                              <input
                                type="checkbox"
                                checked={workspaceSuppressedLists.includes(
                                  list.id,
                                )}
                                onChange={() => {}}
                                className="mr-3 h-4 w-4 rounded border-zinc-700"
                              />
                              <span className="text-sm text-white">
                                {list.name}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Hubspot Lists */}
                  {emailLists.filter((list) => list.source === "Hubspot")
                    .length > 0 && (
                    <div className="mb-4">
                      <div className="mb-2 flex items-center">
                        <Briefcase className="h-5 w-5" />
                        <h3 className="text-md ml-2 font-medium">
                          Hubspot Lists
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                        {emailLists
                          .filter((list) => list.source === "Hubspot")
                          .sort((a, b) => {
                            // Sort enabled items first
                            const aEnabled = workspaceSuppressedLists.includes(
                              a.id,
                            );
                            const bEnabled = workspaceSuppressedLists.includes(
                              b.id,
                            );
                            if (aEnabled && !bEnabled) {
                              return -1;
                            }
                            if (!aEnabled && bEnabled) {
                              return 1;
                            }
                            // If both have same enabled status, sort by name
                            return a.name.localeCompare(b.name);
                          })
                          .map((list) => (
                            <div
                              key={list.id}
                              className={`flex cursor-pointer items-center rounded-md border p-3 transition-colors ${
                                workspaceSuppressedLists.includes(list.id)
                                  ? "border-green-600 bg-green-950/20"
                                  : "border-zinc-800 hover:border-zinc-700"
                              } `}
                              onClick={() => toggleWorkspaceList(list.id)}>
                              <input
                                type="checkbox"
                                checked={workspaceSuppressedLists.includes(
                                  list.id,
                                )}
                                onChange={() => {}}
                                className="mr-3 h-4 w-4 rounded border-zinc-700"
                              />
                              <span className="text-sm text-white">
                                {list.name}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {/* Save button */}
        <div className="mt-6 flex justify-center">
          <Button
            onClick={() => saveSettings()}
            disabled={isSaving || isLoading}
            className="bg-blue-600 hover:bg-blue-700">
            {isSaving ? "Saving..." : "Save Suppression Settings"}
          </Button>
        </div>
      </div>
    </div>
  );
}

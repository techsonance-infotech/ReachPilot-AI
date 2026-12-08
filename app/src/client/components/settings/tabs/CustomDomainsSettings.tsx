"use client";

import { useState, useEffect, Fragment } from "react";
import { useQuery } from "@tanstack/react-query";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import { toast } from "react-hot-toast";
import {
  PencilIcon,
  TrashIcon,
  PlusIcon,
  XMarkIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { CustomDomainRow } from "@reachpilot-ai/db";
import { customDomainApi } from "@/client/api/query-keys/customDomain";
import {
  useCreateCustomDomain,
  useDeleteCustomDomain,
  useCheckDomainExists,
} from "@/client/api/mutations/custom-domain";
import config from "@/config";

const subdomains = [
  {
    prefix: "my",
    description: "Tracking pixel subdomain",
    target: config.landingPageService.customDomainDns,
  },
  {
    prefix: "v",
    description: "Video hosting subdomain",
    target: config.landingPageService.customDomainDns,
  },
];

export default function CustomDomainsSettings() {
  const [domainInput, setDomainInput] = useState("");
  const [editingDomain, setEditingDomain] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<CustomDomainRow | null>(
    null,
  );

  const { data: workspace } = useQuery(workspaceApi.current);
  const { data: customDomains = [], refetch: refetchCustomDomains } = useQuery({
    ...customDomainApi.byWorkspace(workspace?.id || ""),
    enabled: !!workspace?.id,
  });

  const createCustomDomain = useCreateCustomDomain();
  const deleteCustomDomain = useDeleteCustomDomain();
  const checkDomainExists = useCheckDomainExists();

  const isAddingDomain =
    createCustomDomain.isPending || checkDomainExists.isPending;
  const isDeleting = deleteCustomDomain.isPending;

  useEffect(() => {
    if (customDomains.length > 0) {
      setSelectedDomain(customDomains[0]);
    } else if (selectedDomain) {
      // If we have a selected domain, make sure it still exists in the list
      const domainStillExists = customDomains.some(
        (d: CustomDomainRow) => d.id === selectedDomain.id,
      );
      if (!domainStillExists && customDomains.length > 0) {
        setSelectedDomain(customDomains[0]);
      } else if (!domainStillExists) {
        setSelectedDomain(null);
      }
    }
  }, [customDomains, selectedDomain]);

  const validateDomain = (domain: string): boolean => {
    if (
      !domain.match(/^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/)
    ) {
      toast.error("Please enter a valid domain name");
      return false;
    }
    return true;
  };

  const handleAddDomain = async () => {
    if (!workspace?.id) {
      toast.error("Workspace not found. Please try refreshing the page.");
      return;
    }

    if (!domainInput.trim()) {
      toast.error("Please enter a domain name");
      return;
    }

    const baseDomain = domainInput.trim();

    // Validate domain format
    if (!validateDomain(baseDomain)) {
      return;
    }

    if (customDomains.some((custDomain) => custDomain.domain === baseDomain)) {
      toast.error("This domain is already registered");
      return;
    }

    //mcustomDomains domain already exists
    const checkResult = await checkDomainExists.mutateAsync(baseDomain);
    if (checkResult.exists) {
      toast.error("This domain is already registered");
      return;
    }

    try {
      // Create the domain record
      const newDomain = await createCustomDomain.mutateAsync({
        workspaceId: workspace.id,
        domain: baseDomain,
      });

      // Update UI
      setDomainInput("");
      await refetchCustomDomains();

      // Select the newly created domain
      setSelectedDomain(newDomain);
      toast.success("Domain added successfully");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to add domain. Please try again.",
      );
    }
  };

  const handleEditDomain = async (id: string) => {
    if (!workspace?.id) {
      toast.error("Workspace not found. Please try refreshing the page.");
      return;
    }

    if (!validateDomain(editValue)) {
      return;
    }

    if (
      customDomains.some(
        (custDomain) => custDomain.domain === editValue && custDomain.id === id,
      )
    ) {
      cancelEdit();
      return;
    }

    if (customDomains.some((custDomain) => custDomain.domain === editValue)) {
      toast.error("This domain is already registered");
      return;
    }

    try {
      // Delete old domain and create new one with edited value
      await deleteCustomDomain.mutateAsync({
        customDomainId: id,
        workspaceId: workspace.id,
      });

      await createCustomDomain.mutateAsync({
        workspaceId: workspace.id,
        domain: editValue,
      });

      await refetchCustomDomains();
      toast.success("Domain updated successfully");

      setEditingDomain(null);
      setEditValue("");
    } catch (_error) {
      toast.error("Failed to update domain");
    }
  };

  const handleDeleteDomain = async (id: string) => {
    if (!workspace?.id) {
      return;
    }

    try {
      await deleteCustomDomain.mutateAsync({
        customDomainId: id,
        workspaceId: workspace.id,
      });

      // If viewing instructions for the deleted domain, clear it
      if (selectedDomain && selectedDomain.id === id) {
        setSelectedDomain(null);
      }

      toast.success("Domain deleted successfully");
    } catch (_error) {
      toast.error("Failed to delete domain");
    }
  };

  const startEdit = (domain: CustomDomainRow) => {
    setEditingDomain(domain.id);
    setEditValue(domain.domain);
  };

  const cancelEdit = () => {
    setEditingDomain(null);
    setEditValue("");
  };

  const renderDomainInstructions = (domain: CustomDomainRow) => {
    return (
      <>
        <h3 className="mb-3 text-lg font-medium text-white">
          DNS Setup for <span className="text-[#60a5fa]">{domain.domain}</span>
        </h3>

        <p className="mb-4 text-sm text-gray-400">
          To activate your custom domain, add the following DNS records at your
          domain provider.
        </p>

        <div className="space-y-6">
          {subdomains.map((subdomain) => (
            <div
              key={subdomain.prefix}
              className="rounded-xl border border-gray-700 bg-[#1a1a1a] p-5 text-white shadow-md">
              <h3 className="mb-2 flex items-center text-base font-medium">
                <span className="mr-1 text-[#60a5fa]">{subdomain.prefix}.</span>
                {domain.domain}
                <span className="ml-2 text-xs text-gray-400">
                  ({subdomain.description})
                </span>
              </h3>
              <ol className="list-inside list-decimal space-y-3 text-sm text-gray-300">
                <li>
                  Go to your domain provider's DNS settings and add a CNAME
                  record:
                  <div className="mt-2 space-y-2 rounded-md border border-gray-600 bg-[#2a2a2a] p-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Type:</span>
                      <span className="font-medium text-white">CNAME</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Host / Name:</span>
                      <span className="font-medium text-white">
                        {subdomain.prefix}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Target / Value:</span>
                      <span className="font-medium text-white">
                        {subdomain.target}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">TTL:</span>
                      <span className="font-medium text-white">
                        Automatic (or any)
                      </span>
                    </div>
                  </div>
                </li>
                <li>
                  Once added, DNS propagation may take a few hours. If it's not
                  working after 3 hours, contact support.
                </li>
              </ol>
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <>
      <div className="mx-auto max-w-4xl px-8 py-8">
        {/* Domain Management Card */}
        <div className="mb-8 rounded-xl border border-gray-800 bg-[#1a1a1a] p-6 shadow-md">
          <div className="mx-auto max-w-2xl">
            <h2 className="mb-2 text-center text-lg font-medium">
              Custom Domains
            </h2>
            <p className="mb-6 text-center text-sm text-gray-400">
              Custom Domains help improve deliverability of your emails and
              provide a branded experience.
            </p>

            <div className="mb-6 rounded-lg border border-[#1e40af] bg-[#172554] p-4 text-sm text-gray-200">
              <h3 className="mb-2 font-medium text-[#60a5fa]">
                Why use custom domains?
              </h3>
              <ul className="list-disc space-y-1.5 pl-5 text-gray-300">
                <li>
                  <strong>Branded Experience:</strong> Create a consistent brand
                  experience with videos and landing pages on your own domain
                </li>
                <li>
                  <strong>Improved Deliverability:</strong> Custom domains can
                  improve email deliverability rates and reduce the chance of
                  being marked as spam
                </li>
                <li>
                  <strong>Professional Appearance:</strong> Sending from your
                  own domain adds credibility and professionalism to your
                  outreach
                </li>
              </ul>
            </div>

            {/* Add domain form */}
            <div className="mb-6 flex items-center gap-2">
              <input
                type="text"
                placeholder="yourdomain.com"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !isAddingDomain) {
                    e.preventDefault();
                    handleAddDomain();
                  }
                }}
                className="flex-1 rounded-lg border border-gray-700 bg-[#2a2a2a] px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#60a5fa]"
              />
              <button
                onClick={handleAddDomain}
                disabled={isAddingDomain}
                className="flex items-center gap-1 rounded-lg bg-[#2563eb] px-4 py-2 text-white transition hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-50">
                <PlusIcon className="h-4 w-4" />
                <span>{isAddingDomain ? "Adding..." : "Add Domain"}</span>
              </button>
            </div>

            {/* Domain list */}
            {customDomains.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-gray-700 bg-[#232323]">
                <div className="divide-y divide-gray-700">
                  {customDomains.map((domain) => (
                    <div
                      key={domain.id}
                      className="flex items-center justify-between p-3 text-sm transition-colors hover:bg-[#2a2a2a]">
                      {editingDomain === domain.id ? (
                        <div className="flex flex-1 items-center gap-2">
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !isAddingDomain) {
                                e.preventDefault();
                                handleEditDomain(domain.id);
                              }
                            }}
                            className="flex-1 rounded-md border border-gray-600 bg-[#1a1a1a] px-3 py-1 text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                            autoFocus
                          />
                          <button
                            onClick={() => handleEditDomain(domain.id)}
                            disabled={isAddingDomain}
                            className="text-blue-500 hover:text-blue-400">
                            <CheckIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="text-gray-400 hover:text-gray-300">
                            <XMarkIcon className="h-5 w-5" />
                          </button>
                        </div>
                      ) : (
                        <Fragment>
                          <div
                            className={`flex cursor-pointer items-center ${selectedDomain?.id === domain.id ? "font-medium text-[#60a5fa]" : "text-white"}`}
                            onClick={() => setSelectedDomain(domain)}>
                            <span className="mr-3 text-base font-medium">
                              {domain.domain}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-xs ${
                                domain.status === "active"
                                  ? "bg-blue-900 text-blue-300"
                                  : domain.status === "verified"
                                    ? "bg-blue-900 text-blue-300"
                                    : domain.status === "pending"
                                      ? "bg-yellow-900 text-yellow-300"
                                      : "bg-red-900 text-red-300"
                              }`}>
                              {domain.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => startEdit(domain)}
                              className="p-1 text-gray-400 hover:text-blue-400"
                              title="Edit domain"
                              type="button">
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteDomain(domain.id)}
                              disabled={isDeleting}
                              className="p-1 text-gray-400 hover:text-red-400"
                              title="Delete domain"
                              type="button">
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </Fragment>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-gray-400">
                No custom domains added yet. Add your first domain above.
              </div>
            )}
          </div>
        </div>

        {/* Domain setup instructions always shown */}
        <div className="rounded-xl border border-gray-800 bg-[#1a1a1a] p-6 shadow-md">
          <div className="mx-auto max-w-2xl">
            {selectedDomain ? (
              renderDomainInstructions(selectedDomain)
            ) : (
              <>
                <h3 className="mb-3 text-lg font-medium text-white">
                  DNS Setup Instructions{" "}
                  <span className="text-sm font-normal text-gray-400">
                    (Example)
                  </span>
                </h3>

                <p className="mb-4 text-sm text-gray-400">
                  Once you add a domain, you'll need to set up these DNS records
                  at your domain provider.
                </p>

                <div className="space-y-6">
                  {subdomains.map((subdomain) => (
                    <div
                      key={subdomain.prefix}
                      className="rounded-xl border border-gray-700 bg-[#1a1a1a] p-5 text-white shadow-md">
                      <h3 className="mb-2 flex items-center text-base font-medium">
                        <span className="mr-1 text-[#60a5fa]">
                          {subdomain.prefix}.
                        </span>
                        yourdomain.com
                        <span className="ml-2 text-xs text-gray-400">
                          ({subdomain.description})
                        </span>
                      </h3>
                      <ol className="list-inside list-decimal space-y-3 text-sm text-gray-300">
                        <li>
                          Go to your domain provider's DNS settings and add a
                          CNAME record:
                          <div className="mt-2 space-y-2 rounded-md border border-gray-600 bg-[#2a2a2a] p-3">
                            <div className="flex justify-between">
                              <span className="text-gray-400">Type:</span>
                              <span className="font-medium text-white">
                                CNAME
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                Host / Name:
                              </span>
                              <span className="font-medium text-white">
                                {subdomain.prefix}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">
                                Target / Value:
                              </span>
                              <span className="font-medium text-white">
                                {subdomain.target}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">TTL:</span>
                              <span className="font-medium text-white">
                                Automatic (or any)
                              </span>
                            </div>
                          </div>
                        </li>
                        <li>
                          Once added, DNS propagation may take a few hours. If
                          it's not working after 3 hours, contact support.
                        </li>
                      </ol>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

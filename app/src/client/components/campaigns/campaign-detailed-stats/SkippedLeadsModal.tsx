"use client";

import React, { useState, useMemo, useEffect } from "react";
import { X, AlertTriangle, User, Mail, Building, ChevronDown, ChevronRight, Info } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getReasonDisplay, getReasonContext, getReasonColorScheme } from "../../../utils/reasonDisplay";

interface SkippedLead {
  contact_id: string;
  campaign_id: string;
  next_action_status: string;
  error?: string | null;
  next_action_at?: string | null;
  created_at?: string;
  updated_at?: string;
  contacts?: {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
    email?: string | null;
    company_name?: string | null;
    title?: string | null;
    city?: string | null;
    country?: string | null;
    phone_number?: string | null;
    linkedin_url?: string | null;
    website_url?: string | null;
  } | null;
}

interface SkippedLeadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId: string;
}



export const SkippedLeadsModal: React.FC<SkippedLeadsModalProps> = ({
  isOpen,
  onClose,
  campaignId,
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [expandedReasons, setExpandedReasons] = useState<Set<string>>(new Set());
  const pageSize = 20;

  const { data, isLoading, error } = useQuery({
    queryKey: ["skippedLeads", campaignId, currentPage],
    queryFn: async () => {
      const response = await fetch(
        `/api/campaigns/${campaignId}/skipped-contacts?page=${currentPage}&page_size=${pageSize}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch skipped leads");
      }
      const result = await response.json();
      return result;
    },
    enabled: isOpen,
  });

  const skippedLeads = useMemo(() => data?.contacts || [], [data?.contacts]);
  const totalCount = data?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const toggleReasonExpansion = (contactId: string) => {
    setExpandedReasons(prev => {
      const newSet = new Set(prev);
      if (newSet.has(contactId)) {
        newSet.delete(contactId);
      } else {
        newSet.add(contactId);
      }
      return newSet;
    });
  };

  // Lock background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY;
      
      // Lock the body scroll
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      
      return () => {
        // Restore scroll position when modal closes
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [isOpen]);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);


  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="mx-4 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-700 p-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-red-400" />
            <div>
              <h2 className="text-xl font-semibold text-white">Skipped Leads Details</h2>
              <p className="text-sm text-zinc-400">
                {totalCount} leads were skipped during campaign processing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 140px)' }}>
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-white"></div>
                <p className="text-zinc-400">Loading skipped leads...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <AlertTriangle className="mx-auto mb-4 h-8 w-8 text-red-400" />
                <p className="text-red-400">Failed to load skipped leads</p>
                <p className="mt-2 text-sm text-zinc-500">Please try again later</p>
              </div>
            </div>
          ) : skippedLeads.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <User className="mx-auto mb-4 h-8 w-8 text-zinc-400" />
                <p className="text-zinc-400">No skipped leads found</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {skippedLeads.map((lead: SkippedLead) => {
                // Handle the nested contact data structure
                const contact = lead.contacts;
                const firstName = contact?.first_name || "";
                const lastName = contact?.last_name || "";
                const email = contact?.email || "No email";
                const displayName = firstName && lastName ? `${firstName} ${lastName}` : firstName || lastName || "Unknown Name";
                const initials = firstName?.[0] || lastName?.[0] || email?.[0]?.toUpperCase() || "?";
                
                return (
                <div
                  key={lead.contact_id}
                  className="rounded-lg border border-zinc-700/50 bg-zinc-800/40 p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-purple-400 text-sm font-bold text-white">
                          {initials}
                        </div>
                        <div>
                          <div className="font-medium text-white">
                            {displayName}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-zinc-400">
                            <Mail className="h-3 w-3" />
                            {email}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        {contact?.title && (
                          <div className="flex items-center gap-2 text-sm">
                            <User className="h-3 w-3 text-zinc-500" />
                            <span className="text-zinc-400">Job Title:</span>
                            <span className="text-white">{contact.title}</span>
                          </div>
                        )}
                        {contact?.company_name && (
                          <div className="flex items-center gap-2 text-sm">
                            <Building className="h-3 w-3 text-zinc-500" />
                            <span className="text-zinc-400">Company:</span>
                            <span className="text-white">{contact.company_name}</span>
                          </div>
                        )}
                        {(contact?.city || contact?.country) && (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-zinc-400">Location:</span>
                            <span className="text-white">
                              {[contact?.city, contact?.country].filter(Boolean).join(", ")}
                            </span>
                          </div>
                        )}
                        {contact?.phone_number && (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-zinc-400">Phone:</span>
                            <span className="text-white">{contact.phone_number}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Skip Reason */}
                  <div className="mt-3 pt-3 border-t border-zinc-700/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 flex-1">
                        <span className="text-sm text-zinc-400">Skip Reason:</span>
                        <span className={`rounded-full px-3 py-1.5 text-xs font-medium border ${getReasonColorScheme(lead.next_action_status)}`}>
                          {getReasonDisplay(lead.next_action_status, lead.error)}
                        </span>
                        {(getReasonContext(lead.next_action_status) || lead.error) && (
                          <button
                            onClick={() => toggleReasonExpansion(lead.contact_id)}
                            className="ml-1 p-1 rounded-full hover:bg-zinc-700/50 transition-colors"
                            title="Show more details"
                          >
                            {expandedReasons.has(lead.contact_id) ? (
                              <ChevronDown className="h-3 w-3 text-zinc-400" />
                            ) : (
                              <ChevronRight className="h-3 w-3 text-zinc-400" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {/* Expanded reason details */}
                    {expandedReasons.has(lead.contact_id) && (
                      <div className="mt-3 p-3 rounded-lg bg-zinc-800/40 border border-zinc-700/30">
                        <div className="flex items-start gap-2">
                          <Info className="h-4 w-4 text-zinc-400 mt-0.5 flex-shrink-0" />
                          <div className="flex-1 space-y-2">
                            {getReasonContext(lead.next_action_status) && (
                              <p className="text-sm text-zinc-300">
                                {getReasonContext(lead.next_action_status)}
                              </p>
                            )}
                            {lead.error && (
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-zinc-400">Technical Details:</p>
                                <p className="text-xs text-zinc-500 font-mono bg-zinc-900/50 p-2 rounded border border-zinc-700/50 break-all">
                                  {lead.error}
                                </p>
                              </div>
                            )}
                            {lead.next_action_at && (
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-zinc-400">Next Action Scheduled:</p>
                                <p className="text-xs text-zinc-300">
                                  {new Date(lead.next_action_at).toLocaleString()}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer with Pagination */}
        {totalPages > 1 && (
          <div className="flex-shrink-0 flex items-center justify-between border-t border-zinc-700 p-6">
            <div className="text-sm text-zinc-400">
              Showing {currentPage * pageSize + 1} to{" "}
              {Math.min((currentPage + 1) * pageSize, totalCount)} of {totalCount} leads
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                className="rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-1 text-sm text-zinc-300 transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-zinc-400">
                Page {currentPage + 1} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                disabled={currentPage === totalPages - 1}
                className="rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-1 text-sm text-zinc-300 transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

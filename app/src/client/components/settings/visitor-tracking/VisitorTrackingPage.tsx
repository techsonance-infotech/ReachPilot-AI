"use client";

import { useEffect, useMemo, useState } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import { Button } from "@/client/components/ui/button";
import { useUser } from "@/client/hooks/useUser";
import appConfig from "@/config";
import { Copy, Code, Link, Check, Plus, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";

type PixelRow = {
  id: string;
  name: string;
  token: string;
  default_campaign_id: string | null;
  allowed_domains: string[] | null;
  custom_domain_id: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
  };
  
type CustomDomain = {
  id: string;
  domain: string;
  status: string;
};
  
  export default function VisitorTrackingPage() {
  const { user } = useUser();
  const workspaceId = user?.app_metadata?.current_workspace_id as string | undefined;
  const [pixels, setPixels] = useState<PixelRow[]>([]);
  const [customDomains, setCustomDomains] = useState<CustomDomain[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAllowedDomains, setNewAllowedDomains] = useState("");
  const [selectedCustomDomainId, setSelectedCustomDomainId] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [_updating, setUpdating] = useState(false);

  const baseSnippet = useMemo(() => {
    const configuredBase =
      (typeof process !== "undefined" &&
        (process as unknown as { env?: Record<string, string | undefined> })
          .env?.NEXT_PUBLIC_TRACKING_SCRIPT_BASE_URL) || "";
    const base = configuredBase || `${appConfig.landingPageService.url}`;
    return (token: string, customDomain?: string) => {
      // Use obscure filename to avoid detection by tracking blockers
      const scriptUrl = customDomain 
        ? `https://my.${customDomain}/p.js?pixelId=${token}`
        : `${base.replace(/\/$/, "")}/p.js?pixelId=${token}`;
      return `<script async src="${scriptUrl}"></script>`;
    };
  }, []);

  async function load() {
    if (!workspaceId) {
      return;
    }
    setLoading(true);
    try {
      // Load pixels
      const pixelsRes = await fetch(
        `/api/settings/visitor-tracking/pixels?workspace=${workspaceId}`,
      ).then((r) => r.json());
      setPixels(pixelsRes.pixels || []);

      // Load custom domains
      const domainsRes = await fetch(
        `/api/custom-domains?workspace_id=${workspaceId}`,
      ).then((r) => r.json());
      setCustomDomains(domainsRes || []);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceId]);

  async function createPixel(e: React.FormEvent) {
    e.preventDefault();
    if (!workspaceId) {
      return;
    }
    setCreating(true);
    setError("");
    try {
      const response = await fetch(`/api/settings/visitor-tracking/pixels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace_id: workspaceId,
          name: newName || "Website Pixel",
          allowed_domains: newAllowedDomains
            ? newAllowedDomains.split(",").map((s) => s.trim()).filter(Boolean)
            : [],
          custom_domain_id: selectedCustomDomainId || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.error || "Failed to create tracking pixel");
        return;
      }

      setNewName("");
      setNewAllowedDomains("");
      setSelectedCustomDomainId("");
      await load();
    } catch (_err) {
      setError("Failed to create tracking pixel");
    } finally {
      setCreating(false);
    }
  }

  async function updatePixel(id: string, patch: Partial<PixelRow>) {
    await fetch(`/api/settings/visitor-tracking/pixels/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await load();
  }

  async function updatePixelWithCustomDomain(id: string, patch: {
    name?: string;
    allowed_domains?: string[];
    custom_domain_id?: string | null;
  }) {
    setUpdating(true);
    setError("");
    try {
      const response = await fetch(`/api/settings/visitor-tracking/pixels`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.error || "Failed to update tracking pixel");
        return;
      }

      await load();
    } catch (_err) {
      setError("Failed to update tracking pixel");
    } finally {
      setUpdating(false);
    }
  }




  // Delete functionality removed - pixels cannot be deleted
  const copyToClipboard = async (text: string) => {
      await navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex min-h-screen bg-zinc-950 text-white">
      <main className="m-0 px-0 py-0 w-full">
        <TitleHeader
          title="Tracking Pixel"
          subtext="Easily Monitor And Identify Access To Your Site"
        />
        <div className="mx-auto max-w-7xl px-12 pb-12">
          {loading && (
            <div className="flex items-center justify-center py-20">
              <div className="text-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00724c] mx-auto"></div>
                <p className="text-zinc-400">Loading tracking pixels...</p>
              </div>
            </div>
          )}
          
                    {!loading && (
            <>
              {pixels.length === 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Section: Implementation Steps */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Implementation Steps</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-[#006239] rounded-full flex items-center justify-center">
                      <Copy className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Copy Your Pixel Code</p>
                      <p className="text-sm text-zinc-400">
                        Copy your pixel code. Using a custom domain improves deliverability and helps avoid tracking blockers.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-[#006239] rounded-full flex items-center justify-center">
                      <Code className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Add Code To Your Website</p>
                      <p className="text-sm text-zinc-400">Add the code to your website's HTML, preferably in the &lt;head&gt; section.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-[#006239] rounded-full flex items-center justify-center">
                      <Link className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Register Your URLs</p>
                      <p className="text-sm text-zinc-400">Add the URLs where you want to track visitors.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-[#006239] rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Check Visitor Activity</p>
                      <p className="text-sm text-zinc-400">Check the Leads section to see if visitors are being tracked.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Section: Create Pixel Form */}
              <div className="space-y-6">
                <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-lg p-6">
                  <h3 className="mb-4 text-lg font-medium text-zinc-200">Create Tracking Pixel</h3>
                  
                  {error && (
                    <Alert className="mb-4 border-red-500/20 bg-red-500/10">
                      <AlertCircle className="h-4 w-4 text-red-400" />
                      <AlertDescription className="text-red-400">{error}</AlertDescription>
                    </Alert>
                  )}

                  {customDomains.length === 0 && (
                    <Alert className="mb-4 border-blue-500/20 bg-blue-500/10">
                      <AlertCircle className="h-4 w-4 text-blue-400" />
                      <AlertDescription className="text-blue-400">
                        💡 <strong>Pro Tip:</strong> Add a custom domain to improve tracking deliverability and avoid detection by browser extensions. 
                        You can still create tracking pixels without a custom domain.
                      </AlertDescription>
                    </Alert>
                  )}

                  <form onSubmit={createPixel} className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm text-zinc-300">Name</label>
                      <input
                        className="w-full rounded-md border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:border-[#00724c] focus:outline-none focus:ring-1 focus:ring-[#00724c]/20"
                        placeholder="Website Pixel"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm text-zinc-300">
                        Custom Domain <span className="text-zinc-500">(Optional)</span>
                      </label>
                      <select
                        className="w-full rounded-md border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-200 focus:border-[#00724c] focus:outline-none focus:ring-1 focus:ring-[#00724c]/20"
                        value={selectedCustomDomainId}
                        onChange={(e) => setSelectedCustomDomainId(e.target.value)}
                      >
                        <option value="">Use default domain</option>
                        {customDomains
                          .filter(domain => domain.status === 'active')
                          .map(domain => (
                            <option key={domain.id} value={domain.id}>
                              {domain.domain}
                            </option>
                          ))}
                      </select>
                      <p className="mt-1 text-xs text-zinc-500">
                        Optional: Use your custom domain for better deliverability and to avoid tracking blockers
                      </p>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm text-zinc-300">Initial allowed domains (comma-separated)</label>
                      <input
                        className="w-full rounded-md border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:border-[#00724c] focus:outline-none focus:ring-1 focus:ring-[#00724c]/20"
                        placeholder="example.com, sub.example.com"
                        value={newAllowedDomains}
                        onChange={(e) => setNewAllowedDomains(e.target.value)}
                      />
                      <p className="mt-1 text-xs text-zinc-500">You can add more domains after creating the pixel</p>
                    </div>
                    <div className="flex justify-end pt-2">
                      <Button 
                        type="submit" 
                        disabled={creating} 
                        className="bg-[#006239] border border-[#00724c] hover:bg-[#005c33]"
                      >
                        {creating ? "Creating..." : "Create Pixel"}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {pixels.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Section: Implementation Steps */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Implementation Steps</h3>
                <div className="space-y-4">
                                     <div className="flex items-start gap-3">
                     <div className="flex-shrink-0 w-8 h-8 bg-[#006239] rounded-full flex items-center justify-center">
                       <Copy className="w-4 h-4 text-white" />
                     </div>
                     <div>
                       <p className="font-medium">Copy Your Pixel Code</p>
                       <p className="text-sm text-zinc-400">Copy your pixel code.</p>
                     </div>
                   </div>
                   <div className="flex items-start gap-3">
                     <div className="flex-shrink-0 w-8 h-8 bg-[#006239] rounded-full flex items-center justify-center">
                       <Code className="w-4 h-4 text-white" />
                     </div>
                     <div>
                       <p className="font-medium">Add Code To Your Website</p>
                       <p className="text-sm text-zinc-400">Add the code to your website's HTML, preferably in the &lt;head&gt; section.</p>
                     </div>
                   </div>
                   <div className="flex items-start gap-3">
                     <div className="flex-shrink-0 w-8 h-8 bg-[#006239] rounded-full flex items-center justify-center">
                       <Link className="w-4 h-4 text-white" />
                     </div>
                     <div>
                       <p className="font-medium">Register Your URLs</p>
                       <p className="text-sm text-zinc-400">Add the URLs where you want to track visitors.</p>
                     </div>
                   </div>
                   <div className="flex items-start gap-3">
                     <div className="flex-shrink-0 w-8 h-8 bg-[#006239] rounded-full flex items-center justify-center">
                       <Check className="w-4 h-4 text-white" />
                     </div>
                     <div>
                       <p className="font-medium">Check Visitor Activity</p>
                       <p className="text-sm text-zinc-400">Check the Leads section to see if visitors are being tracked.</p>
                     </div>
                   </div>
                </div>
              </div>

              {/* Right Section: Tracking Script and URL Management */}
              <div className="space-y-6">
                {pixels.map((p) => (
                  <div key={p.id} className="space-y-4">
                    {/* Pixel Header */}
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium text-zinc-200">{p.name}</h3>
                    </div>
                                         {/* Tracking Script */}
                     <div className="relative">
                       <div className="bg-[#006239]/10 border border-[#00724c]/30 rounded-lg p-4">
                         <div className="flex items-center justify-between mb-2">
                           <span className="text-sm text-[#00724c]">Tracking Script</span>
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => {
                               const customDomain = customDomains.find(d => d.id === p.custom_domain_id);
                               copyToClipboard(baseSnippet(p.token, customDomain?.domain));
                             }}
                             className="text-[#00724c] hover:text-[#006239]"
                           >
                             <Copy className="w-4 h-4" />
                           </Button>
                         </div>
                         <code className="block text-xs text-[#00724c] overflow-auto">
                           {(() => {
                             const customDomain = customDomains.find(d => d.id === p.custom_domain_id);
                             return baseSnippet(p.token, customDomain?.domain);
                           })()}
                         </code>
                         {p.custom_domain_id ? (
                           <div className="mt-2 text-xs text-green-400">
                             ✅ Using custom domain for better deliverability
                           </div>
                         ) : (
                           <div className="mt-2 text-xs text-blue-400">
                             💡 Tip: Add a custom domain to improve deliverability and avoid tracking blockers
                           </div>
                         )}
                       </div>
                     </div>

                    {/* URL Management */}
                    <div className="space-y-4">
                      {/* Regular URLs Section */}
                      <div className="space-y-2">
                        <label className="text-sm text-zinc-300">Add Regular URLs</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Enter URL (e.g., https://example.com)"
                            className="flex-1 rounded-md border border-zinc-700 bg-zinc-900 p-2.5 text-sm"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const input = e.target as HTMLInputElement;
                                const newDomain = input.value.trim();
                                if (newDomain) {
                                  const currentDomains = p.allowed_domains || [];
                                  const updatedDomains = [...currentDomains, newDomain];
                                  updatePixel(p.id, { allowed_domains: updatedDomains });
                                  input.value = '';
                                }
                              }
                            }}
                          />
                          <Button
                            variant="default"
                            size="sm"
                            onClick={(e) => {
                              e.preventDefault();
                              const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                              const newDomain = input.value.trim();
                              if (newDomain) {
                                const currentDomains = p.allowed_domains || [];
                                const updatedDomains = [...currentDomains, newDomain];
                                updatePixel(p.id, { allowed_domains: updatedDomains });
                                input.value = '';
                              }
                            }}
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add URL
                          </Button>
                        </div>
                        
                        {/* Display Regular URLs */}
                        <div className="space-y-2">
                          {(() => {
                            const regularDomains = p.allowed_domains?.filter(domain => 
                              !customDomains.some(cd => cd.domain === domain && cd.id === p.custom_domain_id)
                            ) || [];
                            
                            return regularDomains.length > 0 ? (
                              regularDomains.map((domain, index) => (
                                <div key={index} className="flex items-center justify-between bg-zinc-800/50 border border-zinc-700/50 rounded-md p-2">
                                  <span className="text-sm text-zinc-200">{domain}</span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      const updatedDomains = p.allowed_domains?.filter(d => d !== domain) || [];
                                      updatePixel(p.id, { allowed_domains: updatedDomains });
                                    }}
                                    className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                                  >
                                    ×
                                  </Button>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-zinc-500">No regular URLs added yet</p>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Custom Domain Section */}
                      {customDomains.length > 0 && (
                        <div className="space-y-2">
                          <label className="text-sm text-zinc-300">Add Custom Domain for Better Deliverability</label>
                          <div className="flex items-center gap-2">
                            <select
                              className="flex-1 rounded-md border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-200 focus:border-[#00724c] focus:outline-none focus:ring-1 focus:ring-[#00724c]/20"
                              onChange={(e) => {
                                const selectedDomainId = e.target.value;
                                if (selectedDomainId) {
                                  const selectedDomain = customDomains.find(d => d.id === selectedDomainId);
                                  if (selectedDomain) {
                                    // Add the custom domain to allowed domains and set it as the custom domain
                                    const currentDomains = p.allowed_domains || [];
                                    const updatedDomains = [...currentDomains, selectedDomain.domain];
                                    updatePixelWithCustomDomain(p.id, {
                                      allowed_domains: updatedDomains,
                                      custom_domain_id: selectedDomainId,
                                    });
                                  }
                                }
                                e.target.value = ''; // Reset selection
                              }}
                            >
                              <option value="">Select a custom domain to add</option>
                              {customDomains
                                .filter(domain => domain.status === 'active')
                                .filter(domain => !p.allowed_domains?.includes(domain.domain)) // Don't show already added domains
                                .map(domain => (
                                  <option key={domain.id} value={domain.id}>
                                    {domain.domain} (Custom Domain)
                                  </option>
                                ))}
                            </select>
                          </div>
                          <p className="text-xs text-zinc-500">
                            Adding a custom domain improves deliverability and helps avoid tracking blockers
                          </p>
                          
                          {/* Display Custom Domains */}
                          <div className="space-y-2">
                            {(() => {
                              const customDomainList = p.allowed_domains?.filter(domain => 
                                customDomains.some(cd => cd.domain === domain && cd.id === p.custom_domain_id)
                              ) || [];
                              
                              return customDomainList.length > 0 ? (
                                customDomainList.map((domain, index) => (
                                  <div key={index} className="flex items-center justify-between bg-green-900/20 border border-green-700/30 rounded-md p-2">
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm text-zinc-200">{domain}</span>
                                      <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">
                                        Custom Domain
                                      </span>
                                    </div>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        const updatedDomains = p.allowed_domains?.filter(d => d !== domain) || [];
                                        updatePixelWithCustomDomain(p.id, {
                                          allowed_domains: updatedDomains,
                                          custom_domain_id: null, // Clear custom domain when removing
                                        });
                                      }}
                                      className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                                    >
                                      ×
                                    </Button>
                                  </div>
                                ))
                              ) : (
                                <p className="text-sm text-zinc-500">No custom domains added yet</p>
                              );
                            })()}
                          </div>
                        </div>
                      )}

                       {/* Status Toggle */}
                       <div className="flex items-center justify-between pt-2">
                         <span className="text-sm text-zinc-300">Pixel Status</span>
                         <div className="flex items-center gap-2">
                           <span className={`text-sm ${p.active ? 'text-green-400' : 'text-red-400'}`}>
                             {p.active ? '● Active' : '○ Inactive'}
                           </span>
                           <Button
                             variant={p.active ? "secondary" : "default"}
                             size="sm"
                             onClick={() => updatePixel(p.id, { active: !p.active })}
                             className={p.active ? "bg-red-600 hover:bg-red-700" : "bg-[#006239] hover:bg-[#005c33]"}
                           >
                             {p.active ? "Deactivate" : "Activate"}
                           </Button>
                         </div>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}



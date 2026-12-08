import { UniboxEmptyView } from "@/client/components/unibox/UniboxEmptyView";
import { LinkedInMessageView } from "@/client/components/unibox/LinkedInMessageView";
import { EmailRow, emailStatus } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import { Letter } from "react-letter";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/client/components/ui/avatar";
import { getEmailDate } from "@/common/utils/emails/info";
import { Prospect, LinkedInCampaign } from "@/types/linkedin";
import { useEffect, useState, useRef } from "react";
import sanitize from "sanitize-html";
import { Spinner } from "../ui/spinner";
import { cn } from "@/client/utils/cn";
import { Text } from "@/client/components/ui/text";
import {
  UserRound,
  Search,
  ExternalLink,
  Loader2,
  AlertCircle,
  X,
  FileText,
  Send,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Textarea } from "@/client/components/ui/textarea";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/client/services/api";

type SelectedEmailColumnProps = {
  emailId: string | null;
  linkedinProspect?: Prospect | null;
  linkedinCampaign?: LinkedInCampaign | null;
  isLinkedIn?: boolean;
  currentCampaignId?: string;
  currentCampaignType?: string;
};

function getEmailName(fromEmail: string) {
  const parts = fromEmail.split(/\s/);

  if (parts.length > 1) {
    return parts[0];
  }
}

function getEmail(fromEmail: string) {
  const parts = fromEmail.split(/\s/);

  if (parts.length > 1) {
    return `<${parts[1]}>`;
  }

  return parts[0];
}

function convertPlainTextLinks(body_html: string) {
  // First normalize spacing issues in the HTML
  const normalizedHtml = body_html
    .replace(/&nbsp;/gi, " ") // Replace non-breaking spaces with regular spaces
    .replace(/\s+/g, " ") // Replace multiple spaces with single space
    .replace(/<p>\s*<\/p>/gi, "") // Remove empty paragraphs
    .replace(/<div>\s*<\/div>/gi, "") // Remove empty divs
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, "<br>"); // Replace multiple br tags with single

  const urlRegexNonGlobal = /(https?:\/\/[^\s<]+[^.,\s<"])/;

  const parser = new DOMParser();
  const doc = parser.parseFromString(normalizedHtml, "text/html");

  function isInsideRestrictedTag(node: HTMLElement) {
    while (node) {
      if (["IMG", "VIDEO", "IFRAME", "A"].includes(node.nodeName)) {
        return true;
      }
      node = node.parentElement as HTMLElement;
    }
    return false;
  }

  // 🔒 Security function to validate and sanitize URLs
  function isValidUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      // Only allow HTTP and HTTPS protocols
      return urlObj.protocol === "http:" || urlObj.protocol === "https:";
    } catch {
      return false;
    }
  }

  const walker = document.createTreeWalker(
    doc.body,
    NodeFilter.SHOW_TEXT,
    null,
  );
  const nodesToReplace = [];
  let node;
  while ((node = walker.nextNode())) {
    if (
      node.parentElement &&
      !isInsideRestrictedTag(node.parentElement) &&
      urlRegexNonGlobal.test(node.textContent as string) &&
      node.textContent
    ) {
      // Create a document fragment to avoid extra wrapper elements
      const fragment = document.createDocumentFragment();

      // 🔒 SECURITY FIX: Use safe DOM manipulation instead of innerHTML
      const textContent = node.textContent;
      let lastIndex = 0;
      let match;

      // Create a fresh global regex for this node to avoid state issues
      const nodeUrlRegex = /(https?:\/\/[^\s<]+[^.,\s<"])/g;

      while ((match = nodeUrlRegex.exec(textContent)) !== null) {
        // Add text before the URL
        if (match.index > lastIndex) {
          const textBefore = textContent.substring(lastIndex, match.index);
          if (textBefore) {
            fragment.appendChild(document.createTextNode(textBefore));
          }
        }

        // Add the URL as a safe link
        const url = match[0];
        if (isValidUrl(url)) {
          const link = document.createElement("a");
          link.href = url; // Browser automatically escapes this
          link.target = "_blank";
          link.rel = "noopener noreferrer"; // Security best practice
          link.textContent = url; // Safe text content, no HTML
          fragment.appendChild(link);
        } else {
          // Invalid URL - just add as text
          fragment.appendChild(document.createTextNode(url));
        }

        lastIndex = match.index + match[0].length;
      }

      // Add remaining text after the last URL
      if (lastIndex < textContent.length) {
        const textAfter = textContent.substring(lastIndex);
        if (textAfter) {
          fragment.appendChild(document.createTextNode(textAfter));
        }
      }

      nodesToReplace.push({ oldNode: node, newNode: fragment });
    }
  }

  nodesToReplace.forEach(({ oldNode, newNode }) => {
    if (oldNode?.parentNode) {
      oldNode.parentNode.replaceChild(newNode, oldNode);
    }
  });

  // Final cleanup of the processed HTML
  const finalHtml = doc.body.innerHTML
    .replace(/\s+/g, " ") // Replace multiple spaces with single space
    .replace(/<p>\s*<\/p>/gi, "") // Remove empty paragraphs
    .replace(/<div>\s*<\/div>/gi, "") // Remove empty divs
    .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, "<br>") // Replace multiple br tags with single
    .trim();

  return finalHtml;
}

export function EmailView({
  emailId,
  linkedinProspect,
  linkedinCampaign,
  currentCampaignId,
  currentCampaignType,
}: SelectedEmailColumnProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoadingLead, setIsLoadingLead] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isErrorExpanded, setIsErrorExpanded] = useState(false);
  const [showOriginalEmail, setShowOriginalEmail] = useState(false);
  const [originalEmailSource, setOriginalEmailSource] = useState<string | null>(
    null,
  );
  const [replyText, setReplyText] = useState("");
  const [isReplySending, setIsReplySending] = useState(false);
  const [replySuccess, setReplySuccess] = useState(false);
  const [optimisticReply, setOptimisticReply] = useState<{
    text: string;
    subject: string;
    timestamp: Date;
  } | null>(null);
  const [hasInitiallyScrolled, setHasInitiallyScrolled] = useState(false);

  const { data: emails, isLoading } = useQuery({
    queryKey: [emailId],
    queryFn: () => apiClient.get<EmailRow[]>(`/unibox/emails/${emailId}`),
    enabled: !!emailId && !linkedinProspect,
  });

  const sendReplyMutation = useMutation({
    mutationFn: async (replyData: {
      originalEmailId: string;
      replyText: string;
      subject: string;
    }) => {
      return apiClient.post("/unibox/emails/reply", replyData);
    },
    onMutate: async (replyData) => {
      // Show optimistic reply immediately
      setOptimisticReply({
        text: replyData.replyText,
        subject: replyData.subject,
        timestamp: new Date(),
      });
    },
    onSuccess: async () => {
      setReplySuccess(true);
      setReplyText("");
      setIsReplySending(false);

      // Clear optimistic reply and refetch the email thread to show the actual reply
      setOptimisticReply(null);
      if (emailId) {
        await queryClient.invalidateQueries({
          queryKey: [emailId],
        });
      }

      setTimeout(() => setReplySuccess(false), 3000);
    },
    onError: (_error) => {
      setIsReplySending(false);
      setOptimisticReply(null); // Clear optimistic reply on error
      // Handle error silently - user will see the button re-enable
    },
  });

  const [firstEmail, ...restEmails] = emails || [];

  // Get the email address to search for (always use the first email to get the original sender)
  const getEmailAddress = () => {
    if (!emails || emails.length === 0) {
      return null;
    }
    // Always use the first email to get the original sender, not the person who replied
    return firstEmail?.to_email?.[0] || firstEmail?.from_email;
  };

  const handleSeeAllMessages = () => {
    const emailAddress = getEmailAddress();
    if (!emailAddress) {
      return;
    }

    // Navigate to unibox with search query for this email address in the current campaign
    const searchQuery = encodeURIComponent(emailAddress);
    const campaignId = currentCampaignId || "1";
    const campaignType = currentCampaignType || "email";

    // Use + for spaces in campaign_type parameter (like unibox expects)
    const encodedCampaignType = campaignType.replace(/ /g, "+");
    router.push(
      `/unibox?search=${searchQuery}&type=campaign&id=${campaignId}&campaign_type=${encodedCampaignType}`,
    );
  };

  const handleShowCrmActivities = async () => {
    const emailAddress = getEmailAddress();
    if (!emailAddress) {
      return;
    }

    setIsLoadingLead(true);
    setErrorMessage(null); // Clear any previous error
    try {
      // Find the lead by email address
      const lead = (await apiClient.get(
        `/crm/leads/email/${encodeURIComponent(emailAddress)}`,
      )) as { id?: string } | null;

      if (lead && lead.id) {
        // Navigate to CRM lead page
        router.push(`/crm/leads/${lead.id}`);
      } else {
        // Show error message inline
        setErrorMessage(`No lead found for email: ${emailAddress}`);
        setIsErrorExpanded(true);
        setIsLoadingLead(false);
      }
    } catch (_error) {
      // Error finding lead
      setErrorMessage(`Error finding lead for email: ${emailAddress}`);
      setIsErrorExpanded(true);
      setIsLoadingLead(false);
    }
  };

  useEffect(() => {
    // Clear error message when switching between emails
    setErrorMessage(null);
    setIsErrorExpanded(false);
    // Reset scroll flag when emailId changes
    setHasInitiallyScrolled(false);
  }, [emailId]);

  const handleToggleError = () => {
    if (errorMessage) {
      setIsErrorExpanded(!isErrorExpanded);
    }
  };

  const handleCloseError = () => {
    setErrorMessage(null);
    setIsErrorExpanded(false);
  };

  const handleShowOriginalEmail = (email: EmailRow) => {
    if (email.source) {
      setOriginalEmailSource(email.source);
      setShowOriginalEmail(true);
    }
  };

  const handleSendReply = () => {
    if (!replyText.trim() || !firstEmail) {
      return;
    }

    setIsReplySending(true);
    const subject = firstEmail.subject?.startsWith("Re:")
      ? firstEmail.subject
      : `Re: ${firstEmail.subject || "No Subject"}`;

    sendReplyMutation.mutate({
      originalEmailId: firstEmail.id,
      replyText: replyText.trim(),
      subject,
    });
  };

  useEffect(() => {
    // Scroll to the selected email when the component mounts or the emailId changes, but not on refetches
    if (
      !isLoading &&
      emailId &&
      emails &&
      emails.length > 0 &&
      containerRef.current &&
      !hasInitiallyScrolled
    ) {
      const emailElement = document.getElementById(emailId);

      if (emailElement && containerRef.current) {
        // If there are multiple emails in the thread, scroll to show part of the previous email
        if (emails.length > 1) {
          // Calculate the target position (show part of previous email)
          const emailOffsetTop = emailElement.offsetTop;
          const targetScrollPosition = Math.max(0, emailOffsetTop - 150);

          // First, scroll to below the target (or to the bottom) to create upward scroll effect
          // Scroll past the target position so we can scroll UP to reveal content
          containerRef.current.scrollTop = targetScrollPosition + 300;

          // Then scroll up to the target position with smooth animation
          setTimeout(() => {
            if (containerRef.current) {
              containerRef.current.scrollTo({
                top: targetScrollPosition,
                behavior: "smooth",
              });
            }
          }, 50);
        } else {
          // For single email, scroll to top
          containerRef.current.scrollTop = 0;
        }

        // Mark that we've done the initial scroll
        setHasInitiallyScrolled(true);
      }
    }
  }, [isLoading, emailId, emails, hasInitiallyScrolled]);

  if (isLoading) {
    return (
      <div className="mt-10 flex w-full items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (linkedinProspect) {
    return (
      <LinkedInMessageView
        prospect={linkedinProspect}
        campaign={linkedinCampaign}
      />
    );
  }

  if (!emails || emails.length === 0) {
    return <UniboxEmptyView label="email" />;
  }

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex h-screen w-full flex-col overflow-y-auto rounded-lg border bg-white">
      <div className="border-b border-[#e2e8f0] bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <Text className="text-lg font-bold text-gray-800">
            {firstEmail?.subject}
          </Text>
        </div>
      </div>

      {/* Display all emails in reverse chronological order (most recent first) */}
      <div className="flex-1 divide-y divide-[#e2e8f0] pb-32">
        <Email email={firstEmail} onShowOriginal={handleShowOriginalEmail} />
        {restEmails.length > 0 &&
          restEmails.map((childEmail) => {
            return (
              <ReplyEmail
                key={childEmail.id}
                email={childEmail}
                onShowOriginal={handleShowOriginalEmail}
              />
            );
          })}
      </div>

      {/* Sticky Reply Input */}
      <div className="sticky bottom-0 left-0 right-0 border-t border-[#e2e8f0] bg-white p-4 shadow-lg">
        <div className="space-y-3">
          {replySuccess && (
            <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
              Reply sent successfully!
            </div>
          )}
          <Textarea
            placeholder="Type your reply here..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            className="min-h-[80px] resize-none border-gray-300 bg-gray-200 text-gray-800 focus-visible:ring-gray-300"
            disabled={isReplySending}
          />
          <div className="flex justify-end">
            <Button
              onClick={handleSendReply}
              disabled={!replyText.trim() || isReplySending}
              className="flex items-center gap-2">
              {isReplySending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {isReplySending ? "Sending..." : "Send Reply"}
            </Button>
          </div>
        </div>
      </div>

      {/* Floating Action Button with Error Handling */}
      <div className="fixed right-6 top-6 z-50">
        {isLoadingLead ? (
          // Loading state
          <Button
            size="lg"
            disabled
            className="h-12 cursor-not-allowed rounded-full bg-gray-400 px-4 text-white shadow-lg">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading...
          </Button>
        ) : (
          <>
            {/* Expandable Error Message */}
            {errorMessage && (
              <div
                className={cn(
                  "absolute right-0 top-16 mt-2 w-80 rounded-lg border border-red-200 bg-red-50 p-4 shadow-lg transition-all duration-300 ease-in-out",
                  isErrorExpanded
                    ? "translate-y-0 scale-100 transform opacity-100"
                    : "pointer-events-none -translate-y-2 scale-95 transform opacity-0",
                )}>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-red-500">
                    <span className="text-xs font-bold text-white">!</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-relaxed text-red-700">
                      {errorMessage}
                    </p>
                  </div>
                  <button
                    onClick={handleCloseError}
                    className="flex-shrink-0 text-red-500 transition-colors hover:text-red-700">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* FAB Button */}
            {errorMessage ? (
              // Error state - show error indicator and allow toggle
              <Button
                onClick={handleToggleError}
                size="lg"
                className={cn(
                  "h-12 cursor-pointer rounded-full px-4 text-white shadow-lg transition-all duration-200",
                  "bg-red-500 hover:bg-red-600 hover:shadow-xl",
                  isErrorExpanded && "bg-red-600",
                )}>
                <AlertCircle className="mr-2 h-4 w-4" />
                Error
              </Button>
            ) : (
              // Normal state - show dropdown menu
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="lg"
                    className="h-12 cursor-pointer rounded-full bg-blue-600 px-4 text-white shadow-lg transition-all duration-200 hover:bg-blue-700 hover:shadow-xl">
                    Show Messages
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  side="bottom"
                  className="mt-2 w-56">
                  <DropdownMenuItem
                    onClick={handleSeeAllMessages}
                    className="cursor-pointer">
                    <Search className="mr-2 h-4 w-4" />
                    See all messages for this person
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleShowCrmActivities}
                    className="cursor-pointer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Show all activities for this lead in CRM
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </>
        )}
      </div>

      {/* Original Email Source Modal */}
      <Dialog open={showOriginalEmail} onOpenChange={setShowOriginalEmail}>
        <DialogContent className="max-h-[80vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Original Email Source</DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {originalEmailSource ? (
              <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-gray-900 p-4 font-mono text-sm text-gray-100">
                {originalEmailSource}
              </pre>
            ) : (
              <p className="text-gray-500">
                No original email source available.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const Email = ({
  email,
  onShowOriginal,
}: {
  email: EmailRow;
  onShowOriginal: (email: EmailRow) => void;
}) => (
  <div className="border-b border-[#e2e8f0]" id={email.id}>
    <div className="border-b border-[#e2e8f0] p-4">
      <div className="flex items-center justify-between pr-4">
        <div>
          <div className="flex items-center">
            <Avatar className="h-9 w-9">
              <AvatarImage src={email.from_email} />
              <AvatarFallback className="bg-gray-200 text-gray-400">
                <UserRound className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div className="ml-3">
              <Text className="font-bold text-gray-700">
                {getEmailName(email.from_email)}
              </Text>
              <Text className="text-sm text-gray-500">
                {getEmail(email.from_email)}
              </Text>
            </div>
          </div>
          <Text className="ml-8 pl-3 text-sm text-gray-800">
            <Text className="font-bold" asChild>
              <span>To</span>
            </Text>{" "}
            {email.to_email?.join(", ") || "Unknown Sender"}
          </Text>
        </div>
        <Text className="text-sm leading-[1.5] text-gray-500">
          {getEmailDate(email)}
        </Text>
      </div>

      {email.status === emailStatus.Values.Failed && email.error && (
        <div className="mt-4 text-sm font-bold text-red-500">
          This email failed to send: {email.error}
        </div>
      )}

      {/* Show Original Email Button */}
      {email.source && (
        <div className="mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onShowOriginal(email)}
            className="flex items-center gap-2 border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50 hover:text-gray-800">
            <FileText className="h-4 w-4" />
            Show Original Email
          </Button>
        </div>
      )}
    </div>

    {/* Email Body */}
    <div
      className={cn(
        "mx-16 my-8 bg-white p-4 text-gray-800",
        "[&_a]:text-blue-500 [&_a]:underline",
        "[&_p]:mb-4 [&_p]:mt-4",
      )}>
      {email.body_html && (
        <div
          dangerouslySetInnerHTML={{
            __html: sanitize(
              email.body_text
                ? convertPlainTextLinks(email.body_html)
                : "<i>Body has no text</i>" +
                    convertPlainTextLinks(email.body_html),
              {
                allowedTags: sanitize.defaults.allowedTags.concat(["img"]),
                allowedAttributes: {
                  ...sanitize.defaults.allowedAttributes,
                  a: ["href", "target", "rel"],
                  img: ["src", "alt", "width", "height", "style"],
                },
                allowedSchemes: ["http", "https", "mailto", "tel"],
              },
            ),
          }}
        />
      )}
    </div>
  </div>
);

const ReplyEmail = ({
  email,
  onShowOriginal,
}: {
  email: EmailRow;
  onShowOriginal: (email: EmailRow) => void;
}) => (
  <div key={email.id} id={email.id}>
    <div className="border-b border-[#e2e8f0] bg-gray-50 p-4">
      <div className="text-sm leading-normal text-gray-700">
        <Text className="font-bold" asChild>
          <span>From:</span>
        </Text>{" "}
        {email.from_email}
      </div>
      <div className="text-sm leading-normal text-gray-700">
        <Text className="font-bold" asChild>
          <span>To:</span>
        </Text>{" "}
        {email.to_email}
      </div>
      <div className="text-sm leading-normal text-gray-700">
        <Text className="font-bold" asChild>
          <span>Sent:</span>
        </Text>{" "}
        {getEmailDate(email)}
      </div>
      <div className="text-sm leading-normal text-gray-700">
        <Text className="font-bold" asChild>
          <span>Subject:</span>
        </Text>{" "}
        {email.subject}
      </div>

      {/* Show Original Email Button */}
      {email.source && (
        <div className="mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onShowOriginal(email)}
            className="flex items-center gap-2 border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50 hover:text-gray-800">
            <FileText className="h-4 w-4" />
            Show Original Email
          </Button>
        </div>
      )}
    </div>
    <div
      className={cn(
        "mx-16 my-8 bg-white p-4 text-gray-800",
        "[&_a]:text-blue-500 [&_a]:underline",
        "[&_p]:mb-4 [&_p]:mt-4",
      )}>
      {email.body_html && (
        <Letter
          html={
            email.body_text
              ? convertPlainTextLinks(email.body_html)
              : "<i>Body has no text</i>" +
                convertPlainTextLinks(email.body_html)
          }
          allowedSchemas={["http", "https", "mailto", "tel"]}
        />
      )}
    </div>
  </div>
);

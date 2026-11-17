import { BookOpen, Check, Code, Copy, X } from "lucide-react";
import { useState } from "react";

// Supabase green color
const supabaseGreen = "#006239";

// Documentation code examples
const codeExamples = {
  trigger: `// Trigger a campaign
fetch('/api/campaigns/trigger', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': 'your-api-token'
  },
  body: JSON.stringify({
    campaignId: '2379d648-2b11-4711-ab16-5e49ab183ab3',
    contacts: [
      {
        first_name: 'Abc',
        last_name: 'Xyz',
        email: 'user1@example.com',
        linkedin_url: 'https://www.linkedin.com/in/alicejohnson',
        job_title: 'Product Manager',
        company_name: 'XYZ Inc'
      }
    ],
    // Optional: Delay in hours from current time
    relativeDelay: 2,
    // Optional: UTC string for absolute time (use either relativeDelay OR absoluteDelay, not both)
    // absoluteDelay: '2024-01-15T10:30:00Z'
  })
})
.then(response => response.json())
.then(data => console.log(data));`,
};

export const ApiDocumentationModal = ({ onClose }: { onClose: () => void }) => {
  const [copiedCodeBlock, setCopiedCodeBlock] = useState<string | null>(null);

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeBlock(id);

    // Reset copied status after 2 seconds
    setTimeout(() => {
      setCopiedCodeBlock(null);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-800 p-4">
          <h2 className="flex items-center text-xl font-semibold text-white">
            <BookOpen
              className="mr-2 h-5 w-5"
              style={{ color: supabaseGreen }}
            />
            Email Campaign API Documentation
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4">
          <div className="mb-6 text-sm text-zinc-300">
            <p>
              This documentation provides code examples for interacting with the
              email campaign API. Replace{" "}
              <code
                className="rounded bg-zinc-800 px-1.5 py-0.5"
                style={{ color: supabaseGreen }}>
                your-api-token
              </code>{" "}
              with an actual API token from the table above.
            </p>
          </div>

          {/* API Endpoints */}
          <div className="space-y-8">
            {/* Trigger Campaign */}
            <div className="overflow-hidden rounded-lg border border-zinc-800">
              <div className="flex items-center justify-between bg-zinc-800 px-4 py-2 font-medium text-white">
                <div className="flex items-center">
                  <Code
                    className="mr-2 h-4 w-4"
                    style={{ color: supabaseGreen }}
                  />
                  Trigger a Campaign
                </div>
                <button
                  onClick={() =>
                    handleCopyCode("trigger", codeExamples.trigger)
                  }
                  className="flex items-center text-xs text-zinc-400 hover:text-white">
                  {copiedCodeBlock === "trigger" ? (
                    <>
                      <Check className="mr-1 h-3.5 w-3.5 text-green-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1 h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="overflow-x-auto bg-zinc-950 p-4">
                <pre className="font-mono text-xs text-zinc-300">
                  {codeExamples.trigger}
                </pre>
              </div>
              <div className="border-t border-zinc-800 bg-zinc-900 p-4">
                <h4 className="mb-2 font-medium text-white">Parameters:</h4>
                <ul className="space-y-1 text-sm text-zinc-300">
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      campaignId
                    </code>{" "}
                    - The ID of the campaign to trigger
                  </li>
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      contacts
                    </code>{" "}
                    - Array of contact objects (see contact fields below)
                  </li>
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      relativeDelay
                    </code>{" "}
                    - <span className="text-zinc-400">Optional</span> Delay in
                    hours from current time (e.g., 2 = 2 hours from now)
                  </li>
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      absoluteDelay
                    </code>{" "}
                    - <span className="text-zinc-400">Optional</span> UTC string
                    for absolute time (e.g., '2024-01-15T10:30:00Z')
                  </li>
                </ul>

                <h5 className="mb-2 mt-4 font-medium text-white">
                  Contact Fields:
                </h5>
                <ul className="space-y-1 text-sm text-zinc-300">
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      email
                    </code>{" "}
                    - <span className="text-red-400">Required</span> Contact's
                    email address
                  </li>
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      first_name
                    </code>{" "}
                    - <span className="text-zinc-400">Optional</span> Contact's
                    first name
                  </li>
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      last_name
                    </code>{" "}
                    - <span className="text-zinc-400">Optional</span> Contact's
                    last name
                  </li>
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      linkedin_url
                    </code>{" "}
                    - <span className="text-zinc-400">Optional</span> Contact's
                    LinkedIn profile URL
                  </li>
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      job_title
                    </code>{" "}
                    - <span className="text-zinc-400">Optional</span> Contact's
                    job title
                  </li>
                  <li>
                    <code className="rounded bg-zinc-800 px-1.5 py-0.5">
                      company_name
                    </code>{" "}
                    - <span className="text-zinc-400">Optional</span> Contact's
                    company name
                  </li>
                </ul>

                <div className="mt-3 rounded-md border border-blue-800/30 bg-blue-900/20 p-3">
                  <p className="text-sm text-blue-300">
                    <strong>Note:</strong> You can only provide either{" "}
                    <code className="rounded bg-blue-800/50 px-1.5 py-0.5">
                      relativeDelay
                    </code>{" "}
                    or{" "}
                    <code className="rounded bg-blue-800/50 px-1.5 py-0.5">
                      absoluteDelay
                    </code>
                    , not both. If neither is provided, the campaign will start
                    immediately.
                  </p>
                </div>

                <div className="mt-3 rounded-md border border-green-800/30 bg-green-900/20 p-3">
                  <p className="text-sm text-green-300">
                    <strong>Data Enrichment:</strong> If optional contact fields
                    are not provided, our system will automatically enrich the
                    contact data using the email address to find additional
                    information like name, job title, company, and LinkedIn
                    profile.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-zinc-800 p-4">
          <button
            onClick={onClose}
            className="rounded-md px-4 py-2 text-white transition-colors"
            style={{ backgroundColor: supabaseGreen }}
            onMouseOver={(e) =>
              (e.currentTarget.style.backgroundColor = "#005230")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.backgroundColor = supabaseGreen)
            }>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

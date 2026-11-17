import { BookOpen } from "lucide-react";
import { Button } from "../../ui/button";
import { useState } from "react";
import { ApiDocumentationModal } from "./ApiDocumentationModal";

export const ApiTokensHeader = () => {
  const [showDocs, setShowDocs] = useState(false);

  return (
    <>
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Authentication Tokens</h2>
          <Button
            onClick={() => setShowDocs(true)}
            className="inline-flex h-8 items-center justify-center rounded-md px-3 text-sm text-white transition-colors">
            <BookOpen className="h-4 w-4" />
            API Documentation
          </Button>
        </div>
        <p className="text-sm text-zinc-400">
          API tokens are used to authenticate requests to the email campaign
          API. Each token should be included in the{" "}
          <code className="rounded bg-zinc-900 px-2 py-1 text-zinc-300">
            x-api-key
          </code>{" "}
          header of your API requests.
        </p>
      </div>

      {showDocs && <ApiDocumentationModal onClose={() => setShowDocs(false)} />}
    </>
  );
};

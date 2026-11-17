import React from "react";
import { Button } from "@/client/components/ui/button";
import AccountInfoCard from "../AccountInfoCard";
import { AlertCircle, CheckCircle2, X, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { ReactNode } from "react";

interface CompleteStepProps {
  syncStats: {
    total: number;
    imported: number;
    failed: number;
  };
  handleLogout: () => Promise<void>;
  handleViewContacts: () => void;
  handleManualSync?: () => Promise<void>;
  isManualSyncing?: boolean;
  account: {
    name: string;
    instance: string;
  };
  title?: string;
  icon: ReactNode;
  isDisconnecting: boolean;
  iconBgColor: string;
}

function CompleteStep({
  syncStats,
  handleLogout,
  handleViewContacts,
  handleManualSync,
  isManualSyncing = false,
  account,
  title,
  isDisconnecting,
  icon,
  iconBgColor,
}: CompleteStepProps) {
  return (
    <>
      <AccountInfoCard {...{ iconBgColor, icon, account }} />

      <div className="flex flex-col items-center justify-center py-6">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
          <CheckCircle2 className="h-10 w-10 text-emerald-500" />
        </div>

        <h2 className="mb-2 text-center text-xl font-bold text-white">
          Sync Complete!
        </h2>
        <p className="mb-6 text-center text-zinc-300">
          Your {title} contacts have been successfully imported and are ready to
          use
        </p>

        {syncStats.total > 0 && (
          <div className="mb-6 w-full max-w-md rounded-lg bg-zinc-900/50 p-4 text-center">
            <p className="mb-2 text-sm font-medium text-zinc-300">
              Sync Results
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-lg font-bold text-white">
                  {syncStats.total}
                </p>
                <p className="text-xs text-zinc-400">Total</p>
              </div>
              <div>
                <p className="text-lg font-bold text-green-500">
                  {syncStats.imported}
                </p>
                <p className="text-xs text-zinc-400">Imported</p>
              </div>
              <div>
                <p className="text-lg font-bold text-amber-500">
                  {syncStats.failed}
                </p>
                <p className="text-xs text-zinc-400">Failed</p>
              </div>
            </div>
          </div>
        )}

        <Alert className="mb-6 w-full max-w-md rounded-lg border border-blue-800/30 bg-blue-900/20 p-4">
          <div className="flex items-start">
            <AlertCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-blue-400" />
            <div>
              <p className="text-sm font-medium text-zinc-300">
                Where to find your contacts
              </p>
              <AlertDescription className="mt-1 text-xs text-zinc-400">
                Your {title} contacts are now available in the{" "}
                <span className="font-medium text-blue-400">
                  Lists &gt; {title}
                </span>{" "}
                section. You can use them to create campaigns, segments, and
                more.
              </AlertDescription>
            </div>
          </div>
        </Alert>

        <div className="mt-4 flex flex-wrap gap-3 justify-center">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="flex items-center rounded-md border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-white transition-colors hover:bg-zinc-700"
            disabled={isDisconnecting}>
            <X className="mr-1.5 h-4 w-4" />
            Disconnect
          </Button>

          {handleManualSync && (
            <Button
              onClick={handleManualSync}
              variant="outline"
              className="flex items-center rounded-md border-blue-700 bg-blue-800 px-4 py-2 text-sm text-white transition-colors hover:bg-blue-700"
              disabled={isManualSyncing || isDisconnecting}>
              <RefreshCw className={`mr-1.5 h-4 w-4 ${isManualSyncing ? 'animate-spin' : ''}`} />
              {isManualSyncing ? 'Syncing...' : 'Re-sync Data'}
            </Button>
          )}

          <Button
            onClick={handleViewContacts}
            className="flex items-center rounded-md bg-[#006239] px-4 py-2 text-sm text-white transition-colors hover:bg-opacity-90">
            <CheckCircle2 className="mr-1.5 h-4 w-4" />
            View Contacts
          </Button>
        </div>
      </div>
    </>
  );
}

export default CompleteStep;

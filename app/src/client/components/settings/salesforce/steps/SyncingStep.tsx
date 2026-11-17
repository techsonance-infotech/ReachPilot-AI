import React from "react";
import { X, Loader2 } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import AccountInfoCard from "../AccountInfoCard";
import { ReactNode } from "react";

interface SyncingStepProps {
  isSyncing: boolean;
  handleLogout: () => Promise<void>;
  isDisconnecting: boolean;
  account: {
    name: string;
    instance: string;
  };
  title?: string;
  description?: string;
  icon: ReactNode;
  iconBgColor: string;
}

const SyncingStep: React.FC<SyncingStepProps> = ({
  isSyncing,
  handleLogout,
  isDisconnecting,
  account,
  title,
  description,
  icon,
  iconBgColor,
}) => {
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">{title}</h2>
      </div>

      <AccountInfoCard {...{ icon, account, iconBgColor }} />

      <div className="flex flex-col items-center justify-center py-6">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-600/20">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full ${iconBgColor}`}>
            {icon}
          </div>
        </div>

        <h2 className="mb-2 text-center text-xl font-bold text-white">
          {title}
        </h2>
        <p className="mb-6 text-center text-zinc-400">{description}</p>

        {isSyncing ? (
          <div className="mb-6 h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        ) : (
          <Loader2 className="mb-6 h-12 w-12 animate-spin text-blue-500" />
        )}

        <div className="mt-6 max-w-md text-center text-sm text-zinc-400">
          <p className="mb-2">We're syncing your contacts:</p>
          <ul className="flex list-inside list-disc flex-col items-start">
            <li>Importing contact information</li>
            <li>Creating contact lists</li>
            <li>Organizing by segments</li>
          </ul>
        </div>
        <div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="mt-3 flex w-[250px] items-center rounded-md border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-white transition-colors hover:bg-zinc-700"
            disabled={isDisconnecting}>
            <X className="mr-1.5 h-4 w-4" />
            Cancel & Disconnect
          </Button>
        </div>
      </div>
    </>
  );
};

export default SyncingStep;

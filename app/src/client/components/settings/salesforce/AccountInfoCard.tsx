import React from "react";
import { Card } from "@/client/components/ui/card";
import { TiTick } from "react-icons/ti";

interface Props {
  account: {
    name: string;
    instance: string;
  };
  icon: React.ReactNode;
  iconBgColor: string;
}

const AccountInfoCard = ({ account, icon, iconBgColor }: Props) => {
  if (!account) {
    return null;
  }

  return (
    <Card className="mb-6 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="flex items-center">
        <div className="relative mr-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full ${iconBgColor}`}>
            {icon}
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-zinc-800 bg-green-500">
            <TiTick className="h-4 w-4 text-white" />
          </div>
        </div>

        <div>
          <h3 className="font-medium text-white">{account.name}</h3>
          {account.instance && (
            <p className="text-sm text-zinc-400">
              Instance: {account.instance}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};

export default AccountInfoCard;

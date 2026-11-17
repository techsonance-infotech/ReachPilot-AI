import React from "react";
import { Plus, UserCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/client/components/ui/button";

type ABTestingSellerPersonasProps = {
  inactivePersonasCount: number;
};

export function ABTestingSellerPersonas({
  inactivePersonasCount,
}: ABTestingSellerPersonasProps) {
  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-zinc-800 bg-gradient-to-r from-zinc-900 to-zinc-950">
      <div className="flex items-stretch">
        <div className="flex-1 p-5">
          <h3 className="mb-2 flex items-center text-lg font-medium">
            <span className="mr-2 text-blue-400">A/B</span>Testing with Multiple
            Personas
          </h3>
          <p className="mb-3 text-sm text-zinc-400">
            Activate more personas to A/B test your outreach. Each lead gets
            assigned to one persona for all communications.
          </p>
          {inactivePersonasCount > 0 ? (
            <p className="text-xs text-zinc-500">
              You have {inactivePersonasCount} inactive{" "}
              {inactivePersonasCount === 1 ? "persona" : "personas"} below.
              Click "Activate" to include in testing.
            </p>
          ) : (
            <Link href="/settings/sender-persona">
              <Button
                className="bg-zinc-800 hover:bg-zinc-700"
                icon={<Plus className="mr-1.5 h-4 w-4" />}>
                Create Another Persona
              </Button>
            </Link>
          )}
        </div>
        <div className="flex w-[180px] flex-col items-center justify-center border-l border-zinc-800 bg-zinc-800/30 p-5">
          <div className="flex items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/20">
              <UserCircle2 className="h-8 w-8 text-blue-400" />
            </div>
            <Plus className="mx-2 h-5 w-5 text-zinc-500" />
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
              <UserCircle2 className="h-8 w-8 text-green-400" />
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-zinc-500">
            Compare different sender profiles
          </p>
        </div>
      </div>
    </div>
  );
}

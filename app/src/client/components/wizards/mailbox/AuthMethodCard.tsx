import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { Card } from "../../ui/card";
import { Button } from "../../ui/button";
import { cn } from "@/client/utils/cn";

interface AuthMethodCardProps {
  title: string;
  isRecommended?: boolean;
  capabilities: { title: string; isAvailable: boolean }[];
  isSelectionDisabled?: boolean;
  onSelect: () => void;
  isSelecting?: boolean;
}

export const AuthMethodCard = ({
  title,
  isRecommended,
  capabilities,
  isSelectionDisabled,
  onSelect,
  isSelecting,
}: AuthMethodCardProps) => {
  return (
    <Card
      className="card-enhanced relative flex flex-col p-6 transition-all duration-300 hover:translate-y-[-4px] hover:scale-[1.02]"
      style={{
        boxShadow: "0 15px 35px rgba(0, 0, 0, 0.9)",
        background:
          "linear-gradient(145deg, rgba(49, 49, 57, 0.95) 0%, rgba(31, 31, 39, 0.98) 100%)",
        borderTop: "1px solid rgba(255, 255, 255, 0.1)",
        borderLeft: "1px solid rgba(255, 255, 255, 0.08)",
      }}>
      {isRecommended && (
        <div className="absolute right-2 top-2 rounded-sm bg-gradient-to-r from-blue-600 to-blue-500 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-md">
          RECOMMENDED
        </div>
      )}
      <h3 className="mb-6 text-xl font-semibold text-white">{title}</h3>

      <div className="mb-8 space-y-4">
        {capabilities.map((capability) => (
          <div className="flex items-start" key={capability.title}>
            <div
              className={cn(
                "mr-3 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full",
                {
                  "bg-gradient-to-r from-green-500/30 to-green-400/20":
                    capability.isAvailable,
                  "bg-gradient-to-r from-red-500/30 to-red-400/20":
                    !capability.isAvailable,
                },
              )}>
              {capability.isAvailable ? (
                <CheckCircle className="h-4 w-4 text-green-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-400" />
              )}
            </div>
            <div className="text-sm text-zinc-300">{capability.title}</div>
          </div>
        ))}
      </div>

      <Button
        variant="muted"
        disabled={isSelectionDisabled}
        onClick={onSelect}
        className="mt-auto w-full bg-gradient-to-r from-zinc-700 to-zinc-800 transition-all duration-300 hover:from-zinc-600 hover:to-zinc-700">
        {isSelecting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Select"}
      </Button>
    </Card>
  );
};

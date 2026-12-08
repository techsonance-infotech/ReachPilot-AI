import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Edit, Plus, Trash } from "lucide-react";
import { useField } from "formik";
import { useState } from "react";

type Signal = {
  id: number;
  text: string;
  isEditing: boolean;
};

type IntentSignalsCardProps = {
  leadSignals?: boolean;
  isViewOnly?: boolean;
};

export const IntentSignalsCard = ({
  leadSignals = false,
  isViewOnly = false,
}: IntentSignalsCardProps) => {
  const [field, _, helpers] = useField<string[]>("signals");
  const [signals, setSignals] = useState<Signal[]>(
    field.value.map((text, index) => ({
      id: Date.now() + index,
      text,
      isEditing: false,
    })),
  );

  const updateFormikValue = (newSignals: Signal[]) => {
    helpers.setValue(newSignals.map((s) => s.text));
  };

  const handleSignalUpdate = (newSignals: Signal[]) => {
    setSignals(newSignals);
    updateFormikValue(newSignals);
  };

  return (
    <div className="premium-card intent-signals-card">
      <div className="relative z-10 mb-6 flex items-center justify-between space-x-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-medium">
              {leadSignals
                ? "Lead Buying Intent Signals"
                : "Account Buying Intent Signals"}
            </h2>
            <Badge
              variant="outline"
              className="border-0 bg-[#2563eb]/10 text-[#2563eb]">
              AI-Powered
            </Badge>
          </div>
          <p className="text-sm text-zinc-400">
            {leadSignals
              ? "Enter key criteria we should use to find the right leads. Our AI will analyze each lead to find the best matches for your campaign."
              : "Enter key criteria we should use to find the right accounts. Our AI will crawl and conduct deep research to find the best matching companies."}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const newSignals = [
              ...signals,
              {
                id: Date.now() + signals.length,
                text: "",
                isEditing: true,
              },
            ];
            handleSignalUpdate(newSignals);
          }}
          className="border-[#60a5fa4d] text-xs text-[#2563eb] hover:bg-zinc-800"
          disabled={isViewOnly}>
          <Plus className="mr-1 h-3 w-3" />
          Add Signal
        </Button>
      </div>

      <div className="relative z-10 space-y-3">
        {signals.map((signal, index) => (
          <div
            key={signal.id}
            className="signal-item group flex items-center gap-3 rounded-lg border bg-zinc-900/50 p-3 transition-colors hover:border-zinc-700">
            <div className="signal-dot h-2 w-2 rounded-full bg-[#2563eb]/80 shadow-lg shadow-[#2563eb]/20" />
            {signal.isEditing ? (
              <Input
                autoFocus
                type="text"
                value={signal.text}
                onChange={(e) => {
                  const newSignals = [...signals];
                  newSignals[index].text = e.target.value;
                  handleSignalUpdate(newSignals);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const newSignals = [...signals];
                    newSignals[index].isEditing = false;
                    handleSignalUpdate(newSignals);
                  }
                }}
                onBlur={() => {
                  const newSignals = [...signals];
                  newSignals[index].isEditing = false;
                  if (!newSignals[index].text.trim()) {
                    newSignals.splice(index, 1);
                  }
                  handleSignalUpdate(newSignals);
                }}
                className="flex-grow border-zinc-700 bg-transparent focus:border-zinc-600"
                containerProps={{
                  className: "flex-1",
                }}
                placeholder={
                  leadSignals
                    ? "e.g., Recently changed jobs or shows interest in this field"
                    : "e.g., Recently announced expansion plans or received funding"
                }
                disabled={isViewOnly}
              />
            ) : (
              <>
                <div className="flex-grow">
                  <p className="text-sm">{signal.text}</p>
                </div>
                <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => {
                      const newSignals = [...signals];
                      newSignals[index].isEditing = true;
                      handleSignalUpdate(newSignals);
                    }}
                    className="p-1 text-zinc-400 transition-colors hover:text-white"
                    disabled={isViewOnly}>
                    <Edit className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => {
                      const newSignals = [...signals];
                      newSignals.splice(index, 1);
                      handleSignalUpdate(newSignals);
                    }}
                    className="p-1 text-zinc-400 transition-colors hover:text-red-400"
                    disabled={isViewOnly}>
                    <Trash className="h-3 w-3" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}

        {signals.length === 0 && (
          <div className="py-8 text-center text-sm text-zinc-500">
            <p>No signals added yet</p>
            <p className="mt-1">Click "Add Signal" to get started</p>
          </div>
        )}
      </div>
    </div>
  );
};

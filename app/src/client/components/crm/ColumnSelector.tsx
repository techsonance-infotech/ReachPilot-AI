import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { Check, Settings, ChevronDown } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { useColumnPreferences } from "@/client/hooks/useColumnPreferences";
import { cn } from "@/client/utils/cn";

interface ColumnOption {
  key: string;
  label: string;
  alwaysVisible?: boolean; // For required columns that can't be hidden
}

interface ColumnSelectorProps {
  workspaceId: string;
  tableName: string;
  columns: ColumnOption[];
  onColumnChange?: (visibleColumns: Record<string, boolean>) => void;
}

export function ColumnSelector({
  workspaceId,
  tableName,
  columns,
  onColumnChange,
}: ColumnSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { columnSettings, isLoading, updateColumnSettings, isUpdating } =
    useColumnPreferences(workspaceId, tableName);

  const currentSettings = useMemo(() => columnSettings || {}, [columnSettings]);

  const handleColumnToggle = useCallback(
    async (columnKey: string, checked: boolean) => {
      const newSettings = {
        ...currentSettings,
        [columnKey]: checked,
      };

      // Update in database
      try {
        await updateColumnSettings(newSettings);

        // Notify parent component
        onColumnChange?.(newSettings);
      } catch (_error) {
        // Could show toast notification instead
      }
    },
    [currentSettings, updateColumnSettings, onColumnChange],
  );

  const visibleColumnsCount = useMemo(
    () => columns.filter((col) => currentSettings[col.key] !== false).length,
    [columns, currentSettings],
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  if (isLoading) {
    return (
      <Button variant="ghost" size="sm" disabled className="text-zinc-400">
        <Settings className="mr-2 h-4 w-4" />
        Column
        <ChevronDown className="ml-1 h-4 w-4" />
      </Button>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        className="text-zinc-400 hover:bg-zinc-800 hover:text-white"
        onClick={() => setIsOpen(!isOpen)}>
        <Settings className="mr-2 h-4 w-4" />
        Column ({visibleColumnsCount})
        <ChevronDown className="ml-1 h-4 w-4" />
      </Button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-md border border-zinc-700 bg-[#1C1C1E] shadow-lg">
          <div className="p-2">
            <div className="mb-2 px-2 py-1 text-xs font-medium text-zinc-400">
              Visible columns ({visibleColumnsCount})
            </div>
            <div className="mb-2 border-t border-zinc-700"></div>

            {columns.map((column) => {
              const isChecked = currentSettings[column.key] !== false;
              const isDisabled = column.alwaysVisible || isUpdating;

              return (
                <div
                  key={column.key}
                  className={cn(
                    "flex cursor-pointer items-center rounded px-2 py-1 text-sm",
                    "text-white hover:bg-zinc-800",
                    isDisabled && "cursor-not-allowed opacity-50",
                  )}
                  onClick={() =>
                    !isDisabled && handleColumnToggle(column.key, !isChecked)
                  }>
                  <div
                    className={cn(
                      "mr-2 flex h-4 w-4 items-center justify-center rounded border",
                      isChecked
                        ? "border-blue-500 bg-blue-500"
                        : "border-zinc-600",
                    )}>
                    {isChecked && <Check className="h-3 w-3 text-white" />}
                  </div>
                  <span>
                    {column.label}
                    {column.alwaysVisible && " (required)"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

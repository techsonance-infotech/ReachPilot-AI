"use client";

import { useState } from "react";
import { Search, Filter, X } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Badge } from "@/client/components/ui/badge";
import type { MailboxFilters } from "@/server/components/mailboxes/database";

interface MailboxFiltersProps {
  filters: MailboxFilters;
  onFiltersChange: (filters: MailboxFilters) => void;
  onClearFilters: () => void;
}

export function MailboxFilters({
  filters,
  onFiltersChange,
  onClearFilters,
}: MailboxFiltersProps) {
  const [searchValue, setSearchValue] = useState(filters.search || "");

  const handleStatusChange = (status: string) => {
    const newFilters = { ...filters };
    if (status === "all") {
      delete newFilters.status;
    } else {
      newFilters.status = status as "Connected" | "Disconnected";
    }
    onFiltersChange(newFilters);
  };

  const handleWarmupStatusChange = (warmupStatus: string) => {
    const newFilters = { ...filters };
    if (warmupStatus === "all") {
      delete newFilters.warmup_status;
    } else {
      newFilters.warmup_status = warmupStatus as "warming" | "not_warming";
    }
    onFiltersChange(newFilters);
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    const newFilters = { ...filters };
    if (value.trim()) {
      newFilters.search = value.trim();
    } else {
      delete newFilters.search;
    }
    onFiltersChange(newFilters);
  };

  const hasActiveFilters =
    filters.status || filters.warmup_status || filters.search;

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-zinc-400" />
          <span className="text-sm font-medium text-zinc-300">Filters</span>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-8 px-2 text-xs text-zinc-400 hover:text-zinc-200">
            <X className="mr-1 h-3 w-3" />
            Clear all
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        {/* Search */}
        <div className="min-w-[200px] flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-zinc-500" />
            <Input
              placeholder="Search mailboxes..."
              value={searchValue}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-10 border-zinc-700 bg-zinc-800 pl-10 text-zinc-200 placeholder:text-zinc-500 focus:border-zinc-600"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="min-w-[140px]">
          <Select
            value={filters.status || "all"}
            onValueChange={handleStatusChange}>
            <SelectTrigger className="h-10 border-zinc-700 bg-zinc-800 text-zinc-200 focus:border-zinc-600">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="border-zinc-700 bg-zinc-800">
              <SelectItem
                value="all"
                className="text-zinc-200 focus:bg-zinc-700">
                All Status
              </SelectItem>
              <SelectItem
                value="Connected"
                className="text-zinc-200 focus:bg-zinc-700">
                Connected
              </SelectItem>
              <SelectItem
                value="Disconnected"
                className="text-zinc-200 focus:bg-zinc-700">
                Disconnected
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Warmup Status Filter */}
        <div className="min-w-[140px]">
          <Select
            value={filters.warmup_status || "all"}
            onValueChange={handleWarmupStatusChange}>
            <SelectTrigger className="h-10 border-zinc-700 bg-zinc-800 text-zinc-200 focus:border-zinc-600">
              <SelectValue placeholder="Warmup" />
            </SelectTrigger>
            <SelectContent className="border-zinc-700 bg-zinc-800">
              <SelectItem
                value="all"
                className="text-zinc-200 focus:bg-zinc-700">
                All Warmup
              </SelectItem>
              <SelectItem
                value="warming"
                className="text-zinc-200 focus:bg-zinc-700">
                Warming
              </SelectItem>
              <SelectItem
                value="not_warming"
                className="text-zinc-200 focus:bg-zinc-700">
                Not Warming
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {filters.search && (
            <Badge variant="secondary" className="bg-zinc-700 text-zinc-200">
              Search: {filters.search}
              <button
                onClick={() => handleSearchChange("")}
                className="ml-1 rounded-full p-0.5 hover:bg-zinc-600">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {filters.status && (
            <Badge variant="secondary" className="bg-zinc-700 text-zinc-200">
              Status: {filters.status}
              <button
                onClick={() => handleStatusChange("all")}
                className="ml-1 rounded-full p-0.5 hover:bg-zinc-600">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {filters.warmup_status && (
            <Badge variant="secondary" className="bg-zinc-700 text-zinc-200">
              Warmup:{" "}
              {filters.warmup_status === "warming" ? "Warming" : "Not Warming"}
              <button
                onClick={() => handleWarmupStatusChange("all")}
                className="ml-1 rounded-full p-0.5 hover:bg-zinc-600">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}

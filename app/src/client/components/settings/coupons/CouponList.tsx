"use client";

import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { cn } from "@/client/utils/cn";
import {
  Check,
  Copy,
  Minus,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
} from "lucide-react";
import { useState } from "react";
import Stripe from "stripe";

interface CouponListProps {
  coupons: Stripe.PromotionCode[];
  onToggleStatus: (id: string, active: boolean) => void;
  isUpdating?: boolean;
  pagination?: {
    hasMore: boolean;
    hasPrevious: boolean;
  };
  onPageChange?: (direction: "next" | "previous") => void;
}

export function CouponList({
  coupons: promotionCodes,
  onToggleStatus,
  isUpdating = false,
  pagination,
  onPageChange,
}: CouponListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const goToPreviousPage = () => {
    onPageChange?.("previous");
  };

  const goToNextPage = () => {
    onPageChange?.("next");
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000); // Reset after 2 seconds
    } catch (_err) {
      // Silently handle copy errors
    }
  };

  const formatTerms = (coupon: Stripe.Coupon) => {
    let discount = "";
    if (coupon.percent_off) {
      discount = `${coupon.percent_off}% off`;
    } else if (coupon.amount_off) {
      const amount = (coupon.amount_off / 100).toFixed(2);
      discount = `$${amount} off`;
    }

    if (coupon.max_redemptions) {
      return `${discount} ${coupon.max_redemptions} times`;
    }

    let duration = "";
    switch (coupon.duration) {
      case "once":
        duration = "once";
        break;
      case "forever":
        duration = "forever";
        break;
      case "repeating":
        duration = "repeating";
        break;
      default:
        duration = coupon.duration;
    }

    return `${discount} ${duration}`;
  };

  const formatRedemptions = (promotionCode: Stripe.PromotionCode) => {
    const timesRedeemed = promotionCode.times_redeemed || 0;

    if (promotionCode.coupon.duration === "once") {
      return `${timesRedeemed}/1`;
    } else if (promotionCode.coupon.max_redemptions) {
      return `${timesRedeemed}/${promotionCode.coupon.max_redemptions}`;
    } else if (promotionCode.coupon.duration === "forever") {
      return `${timesRedeemed}/∞`;
    } else {
      return `${timesRedeemed}/∞`;
    }
  };

  const getStatusBadge = (promotionCode: Stripe.PromotionCode) => {
    if (promotionCode.active) {
      return (
        <Badge
          variant="default"
          className="w-full justify-center bg-green-400/10 text-green-400 hover:bg-green-400/10">
          Active
        </Badge>
      );
    } else {
      return (
        <Badge
          variant="secondary"
          className="text-muted-foreground w-full justify-center">
          Inactive
        </Badge>
      );
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader className="bg-muted border-b">
          <TableRow className="[&>th]:py-2">
            <TableHead className="w-[200px]">Name</TableHead>
            <TableHead className="w-[320px]">Code</TableHead>
            <TableHead className="w-[150px]">Terms</TableHead>
            <TableHead className="w-[120px]">Redemptions</TableHead>
            <TableHead className="w-[100px] text-center">Status</TableHead>
            <TableHead className="w-[80px] text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {promotionCodes.map((promotionCode) => (
            <TableRow key={promotionCode.id} className="[&>td]:py-2">
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  {promotionCode.coupon.name ?? <Minus />}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <code
                    className={cn(
                      "bg-muted text-muted-foreground select-all rounded px-2 py-1 font-mono text-xs",
                      {
                        "text-foreground": promotionCode.active,
                      },
                    )}>
                    {promotionCode.code}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      handleCopy(promotionCode.code, promotionCode.id)
                    }
                    className="h-7 w-7">
                    {copiedId === promotionCode.id ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="text-muted-foreground h-4 w-4" />
                    )}
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="text-sm">
                    {formatTerms(promotionCode.coupon)}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <span className="font-mono text-sm">
                  {formatRedemptions(promotionCode)}
                </span>
              </TableCell>
              <TableCell className="text-center">
                {getStatusBadge(promotionCode)}
              </TableCell>
              <TableCell className="text-center">
                <Button
                  variant="ghost"
                  onClick={() =>
                    onToggleStatus(promotionCode.id, !promotionCode.active)
                  }
                  disabled={isUpdating}
                  className={cn(
                    "h-7",
                    promotionCode.active
                      ? "text-orange-500 hover:bg-orange-400/20 hover:text-orange-500/80"
                      : "text-green-500 hover:bg-green-400/20 hover:text-green-500/80",
                  )}
                  title={
                    promotionCode.active
                      ? "Deactivate coupon"
                      : "Activate coupon"
                  }>
                  {promotionCode.active ? (
                    <>
                      <Pause className="h-4 w-4" /> Deactivate
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" /> Activate
                    </>
                  )}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Pagination Controls */}
      {pagination && (
        <div className="bg-muted/50 flex items-center justify-end gap-2 border-t px-4 py-3">
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPreviousPage}
              disabled={!pagination.hasPrevious}
              className="h-8 pr-5">
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToNextPage}
              disabled={!pagination.hasMore}
              className="h-8 pl-5">
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

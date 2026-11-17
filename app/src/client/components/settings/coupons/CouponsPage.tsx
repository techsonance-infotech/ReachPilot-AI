"use client";

import { TitleHeader } from "@/client/components/common/TitleHeader";
import { Button } from "@/client/components/ui/button";
import { Card, CardContent } from "@/client/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/client/components/ui/dialog";
import { useSuperAdmin } from "@/client/hooks/useSuperAdmin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CreditCard, Plus } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { CouponForm } from "./CouponForm";
import { CouponList } from "./CouponList";
import { useCopyToClipboard } from "@/client/hooks/useCopyToClipboard";

interface PaginationInfo {
  hasMore: boolean;
  hasPrevious: boolean;
}

export function CouponsPage() {
  const { isSuperAdmin, isLoading: isCheckingAdmin } = useSuperAdmin();
  const queryClient = useQueryClient();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [pagination, setPagination] = useState<PaginationInfo>({
    hasMore: false,
    hasPrevious: false,
  });
  const [currentCursor, setCurrentCursor] = useState<{
    startingAfter?: string;
    endingBefore?: string;
  }>({});
  const { copyToClipboard } = useCopyToClipboard();

  // Fetch coupons
  const { data: couponsData, isLoading } = useQuery({
    queryKey: ["coupons", currentCursor],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (currentCursor.startingAfter) {
        params.append("startingAfter", currentCursor.startingAfter);
      }
      if (currentCursor.endingBefore) {
        params.append("endingBefore", currentCursor.endingBefore);
      }

      const response = await fetch(`/api/coupons?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch coupons");
      }
      const data = await response.json();
      setPagination(data.pagination);
      return data.coupons;
    },
    enabled: isSuperAdmin,
  });

  // Create coupon mutation
  const createCoupon = useMutation({
    mutationFn: async (data: {
      name: string;
      couponCode?: string;
      couponType: "percentage_off" | "amount_off";
      discount: number;
      duration: "once" | "forever" | "custom";
      redemptionLimit?: number;
    }) => {
      const response = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create coupon");
      }
      await queryClient.invalidateQueries({ queryKey: ["coupons"] });
      return response.json();
    },
    onSuccess: (response) => {
      if (currentCursor.startingAfter || currentCursor.endingBefore) {
        setCurrentCursor({});
        setPagination({ hasMore: false, hasPrevious: false });
      }

      // Copy coupon code to clipboard and show in toast
      const couponCode = response.promotionCode.code;
      if (couponCode) {
        copyToClipboard(couponCode);
        toast.success(
          `Coupon created successfully! Code "${couponCode}" copied to clipboard.`,
        );
      }

      setIsCreateModalOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Update coupon status mutation
  const updateCouponStatus = useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      const response = await fetch(`/api/coupons/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update coupon status");
      }
      await queryClient.invalidateQueries({ queryKey: ["coupons"] });
      return response.json();
    },
    onSuccess: (_, { active }) => {
      toast.success(
        `Coupon ${active ? "activated" : "deactivated"} successfully`,
      );
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleCreateCoupon = async (data: {
    name: string;
    couponCode?: string;
    couponType: "percentage_off" | "amount_off";
    discount: number;
    duration: "once" | "forever" | "custom";
    redemptionLimit?: number;
  }) => {
    await createCoupon.mutateAsync(data);
  };

  const handleToggleCouponStatus = (id: string, active: boolean) => {
    const action = active ? "activate" : "deactivate";
    if (confirm(`Are you sure you want to ${action} this coupon?`)) {
      updateCouponStatus.mutate({ id, active });
    }
  };

  const handlePageChange = (direction: "next" | "previous") => {
    if (!couponsData || couponsData.length === 0) {
      return;
    }

    if (direction === "next") {
      const lastCoupon = couponsData[couponsData.length - 1];
      setCurrentCursor({
        startingAfter: lastCoupon.id,
        endingBefore: undefined,
      });
    } else {
      const firstCoupon = couponsData[0];
      setCurrentCursor({
        startingAfter: undefined,
        endingBefore: firstCoupon.id,
      });
    }
  };

  // Show loading state while checking admin status
  if (isCheckingAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2"></div>
          <p className="text-foreground">Checking permissions...</p>
        </div>
      </div>
    );
  }

  // Show access denied if not super admin
  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertCircle className="text-destructive mx-auto mb-4 h-12 w-12" />
              <h2 className="text-foreground mb-2 text-xl font-semibold">
                Access Denied
              </h2>
              <p className="text-muted-foreground">
                You must be a super admin to access this page.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <TitleHeader
        title="Coupons"
        subtext="Manage Stripe coupons for discounts and promotions. Only super admins can access this feature."
      />

      <div className="mx-auto max-w-6xl px-12 pb-6">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-bold leading-none tracking-tight">
            Coupons
          </h2>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Coupon
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create New Coupon</DialogTitle>
              </DialogHeader>
              <CouponForm
                onSubmit={handleCreateCoupon}
                isLoading={createCoupon.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="py-8 text-center">
            <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2"></div>
            <p className="text-muted-foreground">Loading coupons...</p>
          </div>
        ) : !couponsData?.length ? (
          <div className="py-8 text-center">
            <CreditCard className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
            <p className="text-muted-foreground">No coupons created yet</p>
            <p className="text-muted-foreground mt-2 text-sm">
              Create your first coupon to get started
            </p>
          </div>
        ) : (
          <CouponList
            coupons={couponsData}
            onToggleStatus={handleToggleCouponStatus}
            isUpdating={updateCouponStatus.isPending}
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </>
  );
}

"use client";
import { fetchInvoices, invoiceKeys } from "@/client/api/query-keys/invoice";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import InvoiceTable from "./InvoiceTable";
import BillingFAQ from "./BillingFAQ";

type InvoiceFilterState = {
  dateRange: string;
};

const Invoice = () => {
  const [filters, setFilters] = useState<InvoiceFilterState>({
    dateRange: "all_time",
  });

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 5,
    pageReferences: [] as string[],
  });

  const currentCursor =
    pagination.pageIndex > 0
      ? pagination.pageReferences[pagination.pageIndex - 1]
      : undefined;

  const queryParams = {
    limit: pagination.pageSize,
    starting_after: currentCursor,
    dateRange: filters.dateRange !== "all_time" ? filters.dateRange : undefined,
  };

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: invoiceKeys.list(queryParams),
    queryFn: () => fetchInvoices(queryParams),
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    setPagination({
      pageIndex: 0,
      pageSize: pagination.pageSize,
      pageReferences: [],
    });
  }, [filters, pagination.pageSize]);

  useEffect(() => {
    if (data?.invoices && data?.invoices?.length > 0 && !isFetching) {
      const lastInvoice = data?.invoices[data?.invoices?.length - 1];

      if (pagination?.pageIndex >= pagination?.pageReferences?.length) {
        setPagination((prev) => ({
          ...prev,
          pageReferences: [...prev.pageReferences, lastInvoice.id],
        }));
      }
    }
  }, [data, isFetching, pagination.pageIndex, pagination.pageReferences]);

  useEffect(() => {
    if (error) {
      toast.error(
        error instanceof Error
          ? `Failed to load invoices: ${error.message}`
          : "Failed to load invoices. Please try again.",
      );
    }
  }, [error]);

  const handleFilterChange = (key: keyof InvoiceFilterState, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleNextPage = () => {
    if (data?.hasMore) {
      setPagination((prev) => ({
        ...prev,
        pageIndex: prev.pageIndex + 1,
      }));
    }
  };

  const handlePrevPage = () => {
    if (pagination.pageIndex > 0) {
      setPagination((prev) => ({
        ...prev,
        pageIndex: prev.pageIndex - 1,
      }));
    }
  };

  const canGoToNextPage = Boolean(data?.hasMore);
  const canGoToPrevPage = pagination?.pageIndex > 0;
  return (
    <div className="mx-auto max-w-5xl px-6 pb-12 lg:px-12">
      <InvoiceTable
        invoices={data?.invoices || []}
        isLoading={isLoading}
        filters={filters}
        onFilterChange={handleFilterChange}
        handlePrevPage={handlePrevPage}
        handleNextPage={handleNextPage}
        isFetching={isFetching}
        canGoToPrevPage={canGoToPrevPage}
        canGoToNextPage={canGoToNextPage}
      />

      <BillingFAQ />
    </div>
  );
};

export default Invoice;

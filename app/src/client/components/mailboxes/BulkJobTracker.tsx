"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import toast from "react-hot-toast";

export interface BulkJob {
  id: string;
  status: "processing" | "completed" | "failed";
  startedAt: string;
  total: number;
  processed: number;
  successful: number;
  failed: number;
  currentMailbox?: string;
  errorCsvUrl?: string;
  completedAt?: string;
}

interface BulkJobTrackerContextType {
  jobs: BulkJob[];
  addJob: (job: BulkJob) => void;
  updateJob: (jobId: string, updates: Partial<BulkJob>) => void;
  removeJob: (jobId: string) => void;
  getRunningJobs: () => BulkJob[];
  clearCompletedJobs: () => void;
  isLoaded: boolean;
  refreshJobs: () => Promise<void>;
}

const BulkJobTrackerContext = createContext<BulkJobTrackerContextType | undefined>(undefined);

export function BulkJobTrackerProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<BulkJob[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchJobs = useCallback(async () => {
    try {
      const response = await fetch("/api/mailboxes/bulk");
      const result = await response.json();

      if (!response.ok || !result.success) {
        // eslint-disable-next-line no-console
        console.error("Failed to fetch bulk jobs:", result.error);
        return;
      }

      const formattedJobs: BulkJob[] = result.jobs.map((job: Record<string, unknown>) => ({
        id: job.id as string,
        status: job.status as "processing" | "completed" | "failed",
        startedAt: job.createdAt as string,
        total: job.total as number,
        processed: job.processed as number,
        successful: job.successful as number,
        failed: job.failed as number,
        currentMailbox: job.currentMailbox as string | undefined,
        errorCsvUrl: job.errorCsvUrl as string | undefined,
        completedAt: job.completedAt as string | undefined,
      }));

      setJobs(formattedJobs);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching bulk jobs:", error);
      toast.error("Failed to load bulk job history");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Load jobs from API on mount
  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Poll for updates on running jobs
  useEffect(() => {
    const runningJobs = jobs.filter(job => job.status === "processing");
    if (runningJobs.length === 0) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const response = await fetch("/api/mailboxes/bulk");
        const result = await response.json();

        if (!response.ok || !result.success) {
          return;
        }

        const updatedJobs: BulkJob[] = result.jobs.map((job: Record<string, unknown>) => ({
          id: job.id as string,
          status: job.status as "processing" | "completed" | "failed",
          startedAt: job.createdAt as string,
          total: job.total as number,
          processed: job.processed as number,
          successful: job.successful as number,
          failed: job.failed as number,
          currentMailbox: job.currentMailbox as string | undefined,
          errorCsvUrl: job.errorCsvUrl as string | undefined,
          completedAt: job.completedAt as string | undefined,
        }));

        setJobs(updatedJobs);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Error polling job updates:", error);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [jobs]);

  const addJob = useCallback((job: BulkJob) => {
    setJobs(prev => [job, ...prev]);
  }, []);

  const updateJob = useCallback((jobId: string, updates: Partial<BulkJob>) => {
    setJobs(prev => prev.map(job =>
      job.id === jobId ? { ...job, ...updates } : job
    ));
  }, []);

  const removeJob = useCallback((jobId: string) => {
    setJobs(prev => prev.filter(job => job.id !== jobId));
  }, []);

  const getRunningJobs = useCallback(() => {
    return jobs.filter(job => job.status === "processing");
  }, [jobs]);

  const clearCompletedJobs = useCallback(() => {
    setJobs(prev => prev.filter(job => job.status === "processing"));
  }, []);

  const refreshJobs = useCallback(async () => {
    await fetchJobs();
  }, [fetchJobs]);

  return (
    <BulkJobTrackerContext.Provider value={{
      jobs,
      addJob,
      updateJob,
      removeJob,
      getRunningJobs,
      clearCompletedJobs,
      isLoaded,
      refreshJobs,
    }}>
      {children}
    </BulkJobTrackerContext.Provider>
  );
}

export function useBulkJobTracker() {
  const context = useContext(BulkJobTrackerContext);
  if (!context) {
    throw new Error("useBulkJobTracker must be used within a BulkJobTrackerProvider");
  }
  return context;
}

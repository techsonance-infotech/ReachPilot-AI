"use client";

import React from "react";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Badge } from "@/client/components/ui/badge";
import {
  ArrowLeft,
  Users,
  TrendingUp,
  Clock,
  Target,
  Mail,
  BarChart,
} from "lucide-react";

interface Workflow {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  enrollments_count?: number;
  active_enrollments?: number;
}

interface WorkflowAnalyticsProps {
  workflow: Workflow;
  onClose: () => void;
}

export function WorkflowAnalytics({
  workflow,
  onClose,
}: WorkflowAnalyticsProps) {
  // Mock analytics data - in real app this would come from API
  const analytics = {
    totalEnrollments: workflow.enrollments_count || 156,
    activeEnrollments: workflow.active_enrollments || 89,
    completedEnrollments: 45,
    conversionRate: 28.8,
    avgTimeToComplete: "14.5 days",
    stageMetrics: [
      {
        stageName: "Score Evaluation",
        enrolled: 156,
        completed: 134,
        conversionRate: 85.9,
      },
      {
        stageName: "High Intent Follow-up",
        enrolled: 134,
        completed: 89,
        conversionRate: 66.4,
      },
      {
        stageName: "Low Engagement Nurture",
        enrolled: 45,
        completed: 32,
        conversionRate: 71.1,
      },
    ],
    recentActivity: [
      { type: "enrollment", count: 12, timeframe: "last 24h" },
      { type: "completion", count: 8, timeframe: "last 24h" },
      { type: "email_sent", count: 45, timeframe: "last 24h" },
    ],
  };

  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <div className="bg-background border-b p-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onClose}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Workflows
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{workflow.name} Analytics</h1>
              <p className="text-muted-foreground">{workflow.description}</p>
            </div>
          </div>
          <Badge variant={workflow.is_active ? "default" : "secondary"}>
            {workflow.is_active ? "Active" : "Paused"}
          </Badge>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        {/* Overview Metrics */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Enrollments
              </CardTitle>
              <Users className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.totalEnrollments}
              </div>
              <p className="text-muted-foreground text-xs">
                +12% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Enrollments
              </CardTitle>
              <Target className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.activeEnrollments}
              </div>
              <p className="text-muted-foreground text-xs">
                Currently in workflow
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Completion Rate
              </CardTitle>
              <TrendingUp className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.conversionRate}%
              </div>
              <p className="text-muted-foreground text-xs">
                +2.4% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Avg. Completion Time
              </CardTitle>
              <Clock className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.avgTimeToComplete}
              </div>
              <p className="text-muted-foreground text-xs">
                -1.2 days from avg
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Stage Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Stage Performance</CardTitle>
            <CardDescription>
              How leads progress through each stage of the workflow
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.stageMetrics.map((stage, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border p-4">
                  <div className="flex-1">
                    <h4 className="font-medium">{stage.stageName}</h4>
                    <div className="text-muted-foreground mt-2 flex items-center gap-4 text-sm">
                      <span>{stage.enrolled} enrolled</span>
                      <span>{stage.completed} completed</span>
                      <Badge variant="secondary">
                        {stage.conversionRate}% conversion
                      </Badge>
                    </div>
                  </div>
                  <div className="w-32">
                    <div className="h-2 w-full rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-blue-600"
                        style={{ width: `${stage.conversionRate}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Activity in the last 24 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {activity.type === "enrollment" && (
                        <Users className="h-4 w-4 text-green-500" />
                      )}
                      {activity.type === "completion" && (
                        <Target className="h-4 w-4 text-blue-500" />
                      )}
                      {activity.type === "email_sent" && (
                        <Mail className="h-4 w-4 text-purple-500" />
                      )}
                      <span className="text-sm font-medium capitalize">
                        {activity.type.replace("_", " ")}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">
                        {activity.count}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {activity.timeframe}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
              <CardDescription>Key metrics over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Enrollment Rate</span>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">+15%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Completion Rate</span>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">+8%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Email Engagement</span>
                  <div className="flex items-center gap-2">
                    <BarChart className="h-4 w-4 text-blue-500" />
                    <span className="text-sm font-medium">+5%</span>
                  </div>
                </div>
                <div className="mt-4 rounded-lg bg-green-50 p-3">
                  <p className="text-sm text-green-700">
                    <strong>Good performance!</strong> This workflow is
                    performing above average with a {analytics.conversionRate}%
                    conversion rate.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

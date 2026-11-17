"use client";

import React from "react";
import { Handle, Position } from "@xyflow/react";
import { Card, CardContent } from "@/client/components/ui/card";
import { Badge } from "@/client/components/ui/badge";

interface NodeData {
  label: string;
  name?: string;
  subtype?: string;
  stage_type?: string;
  color?: string;
  icon?: React.ReactNode;
  description?: string;
  configuration?: Record<string, unknown>;
  isConfigured?: boolean;
}

interface WorkflowStageNodeProps {
  data: NodeData;
  selected?: boolean;
}

export function WorkflowStageNode({ data, selected }: WorkflowStageNodeProps) {
  return (
    <div className="relative">
      <Handle type="target" position={Position.Left} />

      <Card
        className={`min-w-[200px] transition-all duration-200 ${
          selected ? "shadow-lg ring-2 ring-blue-500" : "hover:shadow-md"
        }`}
        style={{
          borderLeft: `4px solid ${data.color}`,
        }}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-full p-2"
              style={{ backgroundColor: `${data.color}20` }}>
              {data.icon}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-medium leading-tight">
                {data.name}
              </h3>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {data.stage_type?.replace("_", " ")}
                </Badge>
              </div>
            </div>
          </div>

          {data.description && (
            <p className="text-muted-foreground mt-2 line-clamp-2 text-xs">
              {data.description}
            </p>
          )}

          {/* Configuration summary */}
          {data.configuration && Object.keys(data.configuration).length > 0 && (
            <div className="mt-2 border-t pt-2">
              <div className="text-muted-foreground text-xs">
                {data.stage_type === "campaign" &&
                data.configuration.campaign_id ? (
                  <span>
                    Campaign:{" "}
                    {String(data.configuration.campaign_name) || "Selected"}
                  </span>
                ) : null}
                {data.stage_type === "wait" &&
                data.configuration.delay_hours ? (
                  <span>
                    Wait: {String(data.configuration.delay_hours)} hours
                  </span>
                ) : null}
                {data.stage_type === "score_check" &&
                data.configuration.threshold ? (
                  <span>Threshold: {String(data.configuration.threshold)}</span>
                ) : null}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Handle type="source" position={Position.Right} />
    </div>
  );
}

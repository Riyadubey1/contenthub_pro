import React from "react";
import { ContentStatus } from "@/types/api";
import { Badge } from "@/components/ui/badge";

const statusStyles: Record<ContentStatus, string> = {
  draft: "bg-warning/10 text-warning border-warning/20",
  published: "bg-success/10 text-success border-success/20",
  archived: "bg-muted text-muted-foreground border-border",
};

export const StatusBadge: React.FC<{ status: ContentStatus }> = ({ status }) => (
  <Badge variant="outline" className={`capitalize text-xs font-medium ${statusStyles[status]}`}>
    {status}
  </Badge>
);

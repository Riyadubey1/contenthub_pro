import React, { useEffect, useState } from "react";
import { contentService } from "@/services/api";
import { FileText, Send, FileEdit, Archive, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface Stats {
  total: number;
  published: number;
  drafts: number;
  archived: number;
}

const statConfig = [
  { key: "total" as const, label: "Total Content", icon: FileText, color: "text-primary" },
  { key: "published" as const, label: "Published", icon: Send, color: "text-success" },
  { key: "drafts" as const, label: "Drafts", icon: FileEdit, color: "text-warning" },
  { key: "archived" as const, label: "Archived", icon: Archive, color: "text-muted-foreground" },
];

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const s = contentService.getStats();
    setStats(s);
  }, []);

  if (!stats) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 skeleton-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Overview</h2>
        <p className="text-sm text-muted-foreground mt-1">Your content at a glance</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statConfig.map(({ key, label, icon: Icon, color }) => (
          <Card key={key} className="border border-border bg-card shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-muted-foreground">{label}</span>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-card-foreground">{stats[key]}</span>
                {key === "published" && (
                  <span className="flex items-center gap-1 text-xs text-success mb-1">
                    <TrendingUp className="h-3 w-3" />
                    Active
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick info */}
      <Card className="border border-border bg-card">
        <CardContent className="p-6">
          <h3 className="text-base font-semibold text-card-foreground mb-2">Quick Start</h3>
          <p className="text-sm text-muted-foreground">
            Welcome to ContentHub. Navigate to <span className="font-medium text-foreground">Content List</span> to manage existing content
            or <span className="font-medium text-foreground">Create Content</span> to add something new.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;

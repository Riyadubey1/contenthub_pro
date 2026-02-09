import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "react-router-dom";
import { Bell } from "lucide-react";

const pageTitle: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/content": "Content List",
  "/content/create": "Create Content",
};

export const AppHeader: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isEditPage = location.pathname.match(/^\/content\/\d+\/edit$/);
  const title = isEditPage ? "Edit Content" : (pageTitle[location.pathname] || "Dashboard");

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/80 backdrop-blur-sm px-8">
      <h1 className="text-lg font-semibold text-foreground">{title}</h1>
      <div className="flex items-center gap-4">
        <button className="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
        </button>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {user?.name?.charAt(0) || "U"}
          </div>
          <span className="text-sm font-medium text-foreground hidden md:block">{user?.name}</span>
        </div>
      </div>
    </header>
  );
};

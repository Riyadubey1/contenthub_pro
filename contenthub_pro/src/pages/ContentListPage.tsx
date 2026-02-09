import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useContents, ContentFilters, useContentMutation } from "@/hooks/useContents";
import { ContentStatus } from "@/types/api";
import { StatusBadge } from "@/components/StatusBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, MoreHorizontal, Pencil, Send, Archive, FileX, Plus } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const ContentListPage: React.FC = () => {
  const navigate = useNavigate();
  const { data, isLoading, fetchContents } = useContents();
  const { updateStatus } = useContentMutation();

  const [filters, setFilters] = useState<ContentFilters>({
    page: 1,
    search: "",
    status: "all",
    sort_by: "created_at",
    sort_order: "desc",
  });

  const [searchInput, setSearchInput] = useState("");

  const reload = useCallback(() => {
    fetchContents(filters);
  }, [filters, fetchContents]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters(f => ({ ...f, search: searchInput, page: 1 }));
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleStatusChange = async (id: number, status: ContentStatus) => {
    try {
      await updateStatus(id, status);
      toast.success(`Content ${status === "published" ? "published" : status === "archived" ? "archived" : "set to draft"}`);
      reload();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const toggleSort = () => {
    setFilters(f => ({ ...f, sort_order: f.sort_order === "desc" ? "asc" : "desc" }));
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by title..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={filters.status}
            onValueChange={(v) => setFilters(f => ({ ...f, status: v as ContentStatus | "all", page: 1 }))}
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={toggleSort} title="Toggle sort order">
            <ArrowUpDown className="h-4 w-4" />
          </Button>
        </div>
        <Button onClick={() => navigate("/content/create")} className="gap-2">
          <Plus className="h-4 w-4" />
          New Content
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 skeleton-pulse rounded-xl" />
          ))}
        </div>
      ) : !data || data.data.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center border border-border">
          <FileX className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-1">No content found</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {filters.search || filters.status !== "all"
              ? "Try adjusting your search or filters"
              : "Create your first content to get started"}
          </p>
          {!filters.search && filters.status === "all" && (
            <Button onClick={() => navigate("/content/create")} className="gap-2">
              <Plus className="h-4 w-4" /> Create Content
            </Button>
          )}
        </Card>
      ) : (
        <>
          <div className="space-y-3">
            {data.data.map((item) => (
              <Card
                key={item.id}
                className="flex items-center justify-between p-5 border border-border hover:shadow-sm transition-shadow cursor-pointer"
                onClick={() => navigate(`/content/${item.id}/edit`)}
              >
                <div className="flex-1 min-w-0 mr-4">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-sm font-semibold text-card-foreground truncate">{item.title}</h3>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{item.description}</p>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Created {format(new Date(item.created_at), "MMM d, yyyy")} · Updated {format(new Date(item.updated_at), "MMM d, yyyy")}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/content/${item.id}/edit`); }}>
                      <Pencil className="h-4 w-4 mr-2" /> Edit
                    </DropdownMenuItem>
                    {item.status !== "published" && (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleStatusChange(item.id, "published"); }}>
                        <Send className="h-4 w-4 mr-2" /> Publish
                      </DropdownMenuItem>
                    )}
                    {item.status !== "draft" && (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleStatusChange(item.id, "draft"); }}>
                        <Pencil className="h-4 w-4 mr-2" /> Set as Draft
                      </DropdownMenuItem>
                    )}
                    {item.status !== "archived" && (
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleStatusChange(item.id, "archived"); }}>
                        <Archive className="h-4 w-4 mr-2" /> Archive
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {data.last_page > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-sm text-muted-foreground">
                Page {data.current_page} of {data.last_page} · {data.total} items
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.current_page <= 1}
                  onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={data.current_page >= data.last_page}
                  onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ContentListPage;

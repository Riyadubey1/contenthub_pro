import { useState, useCallback } from "react";
import { contentService } from "@/services/api";
import { Content, ContentStatus, PaginatedResponse } from "@/types/api";

export interface ContentFilters {
  page: number;
  search: string;
  status: ContentStatus | "all";
  sort_by: "created_at" | "updated_at" | "title";
  sort_order: "asc" | "desc";
}

export function useContents() {
  const [data, setData] = useState<PaginatedResponse<Content> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContents = useCallback(async (filters: ContentFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await contentService.getContents({
        page: filters.page,
        per_page: 6,
        search: filters.search,
        status: filters.status,
        sort_by: filters.sort_by,
        sort_order: filters.sort_order,
      });
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch contents");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { data, isLoading, error, fetchContents };
}

export function useContentMutation() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createContent = useCallback(async (payload: { title: string; description: string; status: ContentStatus }) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await contentService.createContent(payload);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create content");
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateContent = useCallback(async (id: number, payload: { title?: string; description?: string; status?: ContentStatus }) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await contentService.updateContent(id, payload);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update content");
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateStatus = useCallback(async (id: number, status: ContentStatus) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await contentService.updateStatus(id, status);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return { isSubmitting, error, createContent, updateContent, updateStatus };
}

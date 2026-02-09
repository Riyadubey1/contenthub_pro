import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useContentMutation } from "@/hooks/useContents";
import { contentService } from "@/services/api";
import { ContentStatus, Content } from "@/types/api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Save, Send, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const ContentFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { createContent, updateContent, isSubmitting } = useContentMutation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit && id) {
      contentService.getContent(parseInt(id)).then((content: Content) => {
        setTitle(content.title);
        setDescription(content.description);
        setLoading(false);
      }).catch(() => {
        toast.error("Content not found");
        navigate("/content");
      });
    }
  }, [id, isEdit, navigate]);

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!title.trim()) errs.title = "Title is required";
    else if (title.trim().length < 3) errs.title = "Title must be at least 3 characters";
    if (!description.trim()) errs.description = "Description is required";
    else if (description.trim().length < 10) errs.description = "Description must be at least 10 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (status: ContentStatus) => {
    if (!validate()) return;
    try {
      if (isEdit && id) {
        await updateContent(parseInt(id), { title: title.trim(), description: description.trim(), status });
        toast.success("Content updated successfully");
      } else {
        await createContent({ title: title.trim(), description: description.trim(), status });
        toast.success(status === "published" ? "Content published!" : "Draft saved");
      }
      navigate("/content");
    } catch {
      toast.error("Something went wrong");
    }
  };

  const handleReset = () => {
    if (isEdit) {
      navigate("/content");
    } else {
      setTitle("");
      setDescription("");
      setErrors({});
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl space-y-6">
        <div className="h-10 w-48 skeleton-pulse rounded" />
        <div className="h-12 skeleton-pulse rounded-xl" />
        <div className="h-40 skeleton-pulse rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Button variant="ghost" className="mb-6 gap-2 -ml-2" onClick={() => navigate("/content")}>
        <ArrowLeft className="h-4 w-4" /> Back to Content
      </Button>

      <Card className="border border-border">
        <CardContent className="p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Enter content title..."
              value={title}
              onChange={(e) => { setTitle(e.target.value); setErrors(er => ({ ...er, title: undefined })); }}
            />
            {errors.title && (
              <p className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3 w-3" /> {errors.title}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Write your content description..."
              rows={6}
              value={description}
              onChange={(e) => { setDescription(e.target.value); setErrors(er => ({ ...er, description: undefined })); }}
            />
            {errors.description && (
              <p className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3 w-3" /> {errors.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button onClick={() => handleSave("draft")} variant="outline" disabled={isSubmitting} className="gap-2">
              <Save className="h-4 w-4" /> Save as Draft
            </Button>
            <Button onClick={() => handleSave("published")} disabled={isSubmitting} className="gap-2">
              <Send className="h-4 w-4" /> Publish
            </Button>
            <Button variant="ghost" onClick={handleReset} disabled={isSubmitting}>
              {isEdit ? "Cancel" : "Reset"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContentFormPage;

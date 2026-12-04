import { useCreate, useDelete, useList, useUpdate } from "@refinedev/core";
import { FileText, Image as ImageIcon, Paperclip, Pencil, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "@/constants";
import type { ClassMaterial, ClassMaterialAttachment } from "@/types";

type Props = {
  classId: number;
  canManage: boolean;
  isEnrolled: boolean;
};

type CloudinaryUploadResult = {
  secure_url?: string;
  public_id?: string;
  error?: {
    message?: string;
  };
};

const maxFiles = 8;
const maxFileSize = 20 * 1024 * 1024;
const allowedExtensions = new Set([
  "csv",
  "doc",
  "docx",
  "gif",
  "jpeg",
  "jpg",
  "odt",
  "ods",
  "odp",
  "pdf",
  "png",
  "ppt",
  "pptx",
  "rtf",
  "txt",
  "webp",
  "xls",
  "xlsx",
]);
const mimeTypeByExtension: Record<string, string> = {
  csv: "text/csv",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  odt: "application/vnd.oasis.opendocument.text",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  odp: "application/vnd.oasis.opendocument.presentation",
  pdf: "application/pdf",
  png: "image/png",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  rtf: "application/rtf",
  txt: "text/plain",
  webp: "image/webp",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const ClassMaterials = ({ classId, canManage, isEnrolled }: Props) => {
  const resource = `classes/${classId}/materials`;
  const { query } = useList<ClassMaterial>({
    resource,
    pagination: { mode: "off" },
    queryOptions: { enabled: canManage || isEnrolled },
  });
  const { mutateAsync: createMaterial, mutation: { isPending: isCreating } } =
    useCreate();
  const { mutateAsync: updateMaterial, mutation: { isPending: isUpdating } } =
    useUpdate();
  const { mutateAsync: deleteMaterial, mutation: { isPending: isDeleting } } =
    useDelete();

  const fileInput = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState<ClassMaterialAttachment[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const materials = query.data?.data ?? [];
  const isSaving = isCreating || isUpdating || isUploading;

  const uploadFiles = async (files: File[]) => {
    if (isUploading) {
      toast.error("Wait for the current uploads to finish.");
      return;
    }

    const remainingSlots = maxFiles - attachments.length;
    if (files.length > remainingSlots) {
      toast.error(`You can attach up to ${maxFiles} files to a post.`);
      if (fileInput.current) fileInput.current.value = "";
      return;
    }

    const accepted: Array<{ file: File; mimeType: string }> = [];
    for (const file of files) {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      const mimeType = file.type || mimeTypeByExtension[extension] || "";
      if (!allowedExtensions.has(extension) || !mimeTypeByExtension[extension]) {
        toast.error(`${file.name} is not a supported file type.`);
      } else if (file.size < 1 || file.size > maxFileSize) {
        toast.error(`${file.name} must be smaller than 20 MB.`);
      } else {
        accepted.push({ file, mimeType });
      }
    }

    if (accepted.length === 0) {
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      toast.error("File uploads are not configured.");
      return;
    }

    setIsUploading(true);
    const uploaded: ClassMaterialAttachment[] = [];

    try {
      for (const { file, mimeType } of accepted) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
        formData.append("folder", "class-materials");

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(
            CLOUDINARY_CLOUD_NAME
          )}/auto/upload`,
          {
            method: "POST",
            body: formData,
          }
        );
        const result: CloudinaryUploadResult = await response.json();

        if (!response.ok || !result.secure_url || !result.public_id) {
          throw new Error(result.error?.message ?? `Could not upload ${file.name}`);
        }

        uploaded.push({
          name: file.name,
          url: result.secure_url,
          publicId: result.public_id,
          mimeType,
          bytes: file.size,
        });
      }

      toast.success(`${uploaded.length} file${uploaded.length === 1 ? "" : "s"} uploaded.`);
    } catch (error) {
      console.error("Class material attachment upload failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Could not upload attachments."
      );
    } finally {
      if (uploaded.length > 0) {
        setAttachments((current) => [...current, ...uploaded]);
      }
      setIsUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = {
      title,
      content,
      attachments,
    };

    try {
      if (editingId === null) {
        await createMaterial({ resource, values });
        toast.success("Class material posted.");
      } else {
        await updateMaterial({
          resource,
          id: editingId,
          values,
          meta: { method: "put" },
        });
        toast.success("Class material updated.");
      }
      resetForm();
    } catch (error) {
      console.error("Saving class material failed:", error);
      toast.error("Could not save this class material.");
    }
  };

  const resetForm = () => {
    setTitle("");
    setContent("");
    setAttachments([]);
    setEditingId(null);
  };

  const startEditing = (material: ClassMaterial) => {
    setEditingId(material.id);
    setTitle(material.title);
    setContent(material.content);
    setAttachments(material.attachments);
  };

  const removeMaterial = async (material: ClassMaterial) => {
    if (!window.confirm(`Delete "${material.title}" from this class?`)) return;

    try {
      await deleteMaterial({ resource, id: material.id });
      if (editingId === material.id) resetForm();
      toast.success("Class material deleted.");
    } catch (error) {
      console.error("Deleting class material failed:", error);
      toast.error("Could not delete this class material.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Class Learning Hub</CardTitle>
        <CardDescription>
          Lessons, notes, announcements, and files shared with this class.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!canManage && !isEnrolled ? (
          <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
            Join this class to unlock its lessons and learning materials.
          </p>
        ) : (
          <>
            {canManage && (
              <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">
                    {editingId === null ? "Share something with your class" : "Edit class post"}
                  </h3>
                  {editingId !== null && (
                    <Button type="button" variant="ghost" onClick={resetForm}>
                      Cancel edit
                    </Button>
                  )}
                </div>

                <Input
                  aria-label="Post title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Post title"
                  maxLength={160}
                  required
                />
                <Textarea
                  aria-label="Lesson or announcement"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  onPaste={(event) => {
                    const pastedFiles = Array.from(event.clipboardData.files);
                    if (pastedFiles.length > 0) {
                      event.preventDefault();
                      void uploadFiles(pastedFiles);
                    }
                  }}
                  placeholder="Write or paste your lesson, notes, or announcement here. You can also paste an image or file."
                  className="min-h-36"
                  maxLength={50000}
                />

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileInput}
                    type="file"
                    aria-label="Attach images or documents"
                    multiple
                    accept=".csv,.doc,.docx,.gif,.jpeg,.jpg,.odt,.ods,.odp,.pdf,.png,.ppt,.pptx,.rtf,.txt,.webp,.xls,.xlsx"
                    className="hidden"
                    onChange={(event) => {
                      void uploadFiles(Array.from(event.target.files ?? []));
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInput.current?.click()}
                    disabled={isUploading || attachments.length >= maxFiles}
                  >
                    <UploadCloud className="mr-2 size-4" />
                    Add photos or documents
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    Up to {maxFiles} files, 20 MB each. PDF, Office, text, and image files.
                  </span>
                </div>

                {attachments.length > 0 && (
                  <ul className="space-y-2">
                    {attachments.map((attachment, index) => (
                      <li
                        key={`${attachment.publicId}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-md bg-muted/40 px-3 py-2 text-sm"
                      >
                        <span className="flex min-w-0 items-center gap-2 truncate">
                          <Paperclip className="size-4 shrink-0" />
                          <span className="truncate">{attachment.name}</span>
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setAttachments((current) =>
                              current.filter((_, itemIndex) => itemIndex !== index)
                            )
                          }
                        >
                          Remove
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex justify-end">
                  <Button type="submit" disabled={isSaving || isDeleting || !title.trim()}>
                    {isUploading
                      ? "Uploading files..."
                      : editingId === null
                        ? "Post to class"
                        : "Save changes"}
                  </Button>
                </div>
              </form>
            )}

            <section className="space-y-4" aria-label="Class materials">
              <h3 className="font-semibold">Shared with this class</h3>
              {query.isLoading ? (
                <p className="text-sm text-muted-foreground">Loading class materials...</p>
              ) : query.isError ? (
                <p className="text-sm text-destructive">
                  Could not load class materials. Please try again.
                </p>
              ) : materials.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No materials have been shared yet.
                </p>
              ) : (
                materials.map((material) => (
                  <article key={material.id} className="space-y-3 rounded-lg border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold">{material.title}</h4>
                        <p className="text-xs text-muted-foreground">
                          {new Date(material.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {canManage && (
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${material.title}`}
                            onClick={() => startEditing(material)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${material.title}`}
                            onClick={() => void removeMaterial(material)}
                            disabled={isDeleting}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      )}
                    </div>

                    {material.content && (
                      <p className="whitespace-pre-wrap break-words text-sm">
                        {material.content}
                      </p>
                    )}

                    {material.attachments.length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {material.attachments.map((attachment) => {
                          const isImage = attachment.mimeType.startsWith("image/");
                          return (
                            <a
                              key={attachment.publicId}
                              href={attachment.url}
                              target="_blank"
                              rel="noreferrer"
                              className="group overflow-hidden rounded-md border hover:border-primary"
                            >
                              {isImage ? (
                                <img
                                  src={attachment.url}
                                  alt={attachment.name}
                                  loading="lazy"
                                  className="max-h-72 w-full object-contain bg-muted/30"
                                />
                              ) : (
                                <div className="flex items-center gap-3 p-4">
                                  <FileText className="size-6 shrink-0 text-primary" />
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">
                                      {attachment.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {formatBytes(attachment.bytes)} · Download or open
                                    </p>
                                  </div>
                                </div>
                              )}
                              {isImage && (
                                <span className="flex items-center gap-2 p-2 text-xs text-muted-foreground">
                                  <ImageIcon className="size-3" />
                                  {attachment.name}
                                </span>
                              )}
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </article>
                ))
              )}
            </section>
          </>
        )}
      </CardContent>
    </Card>
  );
};

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default ClassMaterials;

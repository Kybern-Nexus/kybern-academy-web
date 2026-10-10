"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, LoaderCircle, Upload } from "lucide-react";
import {
  uploadAssignmentFile,
  type AssignmentFileInput,
} from "@/lib/api/academy";
import { isKybernApiError } from "@/lib/errors";
import { DocumentPreview } from "./document-preview";

type Entry = {
  id: string;
  file: File;
  receipt?: AssignmentFileInput;
  error?: string;
};
export type AttachmentState = {
  files: AssignmentFileInput[];
  blocked: boolean;
};
const accept = ".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.csv,.log,.docx,.zip";
export function AttachmentComposer({
  assignmentId,
  maximumFiles,
  disabled,
  onChange,
}: {
  assignmentId: string;
  maximumFiles: number;
  disabled: boolean;
  onChange: (state: AttachmentState) => void;
}) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [validation, setValidation] = useState("");
  const alive = useRef(true);
  const removed = useRef(new Set<string>());
  const controllers = useRef(new Map<string, AbortController>());
  useEffect(() => {
    alive.current = true;
    const active = controllers.current;
    return () => {
      alive.current = false;
      active.forEach((c) => c.abort());
    };
  }, []);
  useEffect(() => {
    onChange({
      files: entries.flatMap((e) => (e.receipt ? [e.receipt] : [])),
      blocked: entries.some((e) => !e.receipt),
    });
  }, [entries, onChange]);
  async function upload(entry: Entry) {
    if (!alive.current || removed.current.has(entry.id)) return;
    const controller = new AbortController();
    controllers.current.set(entry.id, controller);
    setEntries((list) =>
      list.map((e) => (e.id === entry.id ? { ...e, error: undefined } : e)),
    );
    try {
      const result = await uploadAssignmentFile(
        assignmentId,
        entry.file,
        controller.signal,
      );
      if (!controller.signal.aborted)
        setEntries((list) =>
          list.map((e) =>
            e.id === entry.id ? { ...e, receipt: result.data } : e,
          ),
        );
    } catch (error) {
      const message =
        isKybernApiError(error) && error.status === 400
          ? "This file could not be accepted. Check its format, contents and 50 MiB limit."
          : isKybernApiError(error) && error.status === 403
            ? "You no longer have access to upload for this course."
            : isKybernApiError(error) && error.status === 409
              ? "This assignment is no longer accepting uploads."
              : isKybernApiError(error) && error.status === 503
                ? "Document storage is temporarily unavailable. Please retry later."
                : "Upload failed. Check your connection and course access, then retry.";
      if (!controller.signal.aborted)
        setEntries((list) =>
          list.map((e) =>
            e.id === entry.id
              ? {
                  ...e,
                  error: message,
                }
              : e,
          ),
        );
    } finally {
      controllers.current.delete(entry.id);
    }
  }
  function select(files: File[]) {
    setValidation("");
    if (files.length + entries.length > maximumFiles) {
      setValidation(
        `Choose no more than ${maximumFiles} files for this revision.`,
      );
      return;
    }
    if (files.some((f) => !f.size || f.size > 50 * 1024 * 1024)) {
      setValidation("Each file must be between 1 byte and 50 MiB.");
      return;
    }
    if (
      files.some(
        (f) =>
          !accept
            .split(",")
            .includes("." + f.name.split(".").pop()?.toLowerCase()),
      )
    ) {
      setValidation("Choose a PDF, image, text document, DOCX or ZIP.");
      return;
    }
    if (
      files.some((f) =>
        entries.some((e) => e.file.name === f.name && e.file.size === f.size),
      )
    ) {
      setValidation("This document is already selected.");
      return;
    }
    const added = files.map((file) => ({ id: crypto.randomUUID(), file }));
    setEntries((list) => [...list, ...added]);
    // Upload sequentially to bound server memory per browser submission.
    void (async () => {
      for (const entry of added) await upload(entry);
    })();
  }
  return (
    <section className="space-y-3" aria-label="Supporting documents">
      <div>
        <h3 className="text-sm font-semibold">Supporting documents</h3>
        <p className="mt-1 text-xs leading-relaxed text-text-muted">
          Up to {maximumFiles} files · 50 MiB each. PDF, PNG, JPEG, WebP, text,
          DOCX or ZIP. Preview your documents before submitting.
        </p>
      </div>
      <label className="flex items-center gap-3 rounded-xl border border-dashed border-border-default bg-surface-soft p-4 transition-colors hover:bg-surface-card focus-within:ring-2 focus-within:ring-focus-ring">
        <Upload className="h-5 w-5 text-text-muted" />
        <span className="min-w-0 flex-1 text-xs font-semibold">
          Choose documents
          <input
            aria-label="Choose supporting documents"
            type="file"
            multiple
            accept={accept}
            disabled={
              disabled ||
              entries.length >= maximumFiles ||
              entries.some((e) => !e.receipt && !e.error)
            }
            className="mt-2 block max-w-full text-xs"
            onChange={(e) => {
              select(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />
        </span>
      </label>
      {validation && (
        <p role="alert" className="text-xs text-status-danger">
          {validation}
        </p>
      )}
      {entries.map((entry) => (
        <div key={entry.id} className="space-y-2">
          <DocumentPreview local={entry.file} />
          <div className="flex items-center justify-between gap-3 px-1 text-xs">
            {entry.error ? (
              <span role="alert" className="text-status-danger">
                {entry.error}
              </span>
            ) : entry.receipt ? (
              <span className="flex items-center gap-1 text-text-sage">
                <CheckCircle2 className="h-3 w-3" />
                Uploaded · ready to submit
              </span>
            ) : (
              <span
                role="status"
                className="flex items-center gap-1 text-text-muted"
              >
                <LoaderCircle className="h-3 w-3 animate-spin" />
                Uploading…
              </span>
            )}
            <div className="flex gap-3">
              {entry.error && (
                <button
                  type="button"
                  disabled={disabled}
                  className="academy-link"
                  onClick={() => void upload(entry)}
                >
                  Retry upload
                </button>
              )}
              <button
                type="button"
                disabled={disabled}
                className="academy-link"
                onClick={() => {
                  removed.current.add(entry.id);
                  controllers.current.get(entry.id)?.abort();
                  setEntries((list) => list.filter((e) => e.id !== entry.id));
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}
      {entries.length > 0 && (
        <p className="text-xs text-text-muted">
          Uploads are private. Your instructor receives them when you submit
          this revision.
        </p>
      )}
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Download, FileText, LoaderCircle, X } from "lucide-react";
import { readAssignmentFile, type AssignmentFile } from "@/lib/api/academy";

type Source =
  | { local: File; file?: never; submissionId?: never }
  | { local?: never; file: AssignmentFile; submissionId: string };

// Blob URLs exist only while the preview is mounted and are revoked on close.
// No third-party document service receives private learner work.
export function DocumentPreview(props: Source) {
  const filename = props.local?.name ?? props.file!.filename;
  const size = props.local?.size ?? props.file!.sizeBytes;
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-border-default bg-surface-soft p-3">
      <div className="flex items-start gap-3">
        <FileText
          className="mt-1 h-5 w-5 shrink-0 text-text-muted"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="break-all text-sm font-semibold">{filename}</p>
          <p className="mt-1 text-xs text-text-muted">
            {(size / 1048576).toFixed(2)} MiB ·{" "}
            {props.local ? "Selected document" : "Submitted document"}
          </p>
        </div>
        <button
          type="button"
          className="academy-outline shrink-0"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Preview"}
        </button>
      </div>
      {open && <PreviewContents {...props} close={() => setOpen(false)} />}
    </div>
  );
}
function PreviewContents({ close, ...props }: Source & { close: () => void }) {
  const filename = props.local?.name ?? props.file!.filename;
  const [document, setDocument] = useState<{
    url: string;
    type: string;
    text?: string;
  }>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;
    async function load() {
      try {
        const blob =
          props.local ??
          (await readAssignmentFile(
            props.submissionId!,
            props.file!.id,
            controller.signal,
          ));
        if (controller.signal.aborted) return;
        const extension = filename.split(".").pop()?.toLowerCase();
        // Local browser MIME is a hint; server MIME is authoritative after upload.
        const type =
          props.file?.contentType ??
          (extension === "pdf"
            ? "application/pdf"
            : ["txt", "md", "csv", "log"].includes(extension ?? "")
              ? "text/plain"
              : blob.type);
        const text =
          type === "text/plain" ? await blob.slice(0, 65536).text() : undefined;
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(new Blob([blob], { type }));
        setDocument({ url: objectUrl, type, text });
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [props.local, props.file, props.submissionId, filename, attempt]);
  if (error)
    return (
      <div role="alert" className="mt-3 space-y-3 text-sm">
        <p>
          Unable to open this document. Your access may have changed, or storage
          is temporarily unavailable.
        </p>
        <button
          type="button"
          className="academy-outline"
          onClick={() => {
            setError(false);
            setDocument(undefined);
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  if (!document)
    return (
      <p
        role="status"
        className="mt-4 flex items-center gap-2 text-xs text-text-muted"
      >
        <LoaderCircle className="h-4 w-4 animate-spin" />
        Opening document…
      </p>
    );
  return (
    <div className="mt-4 space-y-3">
      <div className="flex justify-between gap-3">
        <a
          className="academy-link inline-flex items-center gap-2"
          href={document.url}
          download={filename}
        >
          <Download className="h-4 w-4" />
          Download document
        </a>
        <button
          type="button"
          className="academy-link"
          onClick={close}
          aria-label="Close document preview"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {document.type === "application/pdf" ? (
        <>
          <iframe
            title={`Preview of ${filename}`}
            src={document.url}
            sandbox="allow-same-origin"
            className="h-[480px] w-full rounded-lg border border-border-default bg-surface-card"
          />
          <p className="text-xs text-text-muted">
            If your browser cannot display the PDF, use Download document.
          </p>
        </>
      ) : ["image/png", "image/jpeg", "image/webp"].includes(document.type) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={document.url}
          alt={`Submitted evidence: ${filename}`}
          className="max-h-[480px] w-full rounded-lg object-contain"
        />
      ) : document.type === "text/plain" ? (
        <>
          <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-surface-card p-4 text-xs leading-relaxed">
            {document.text}
          </pre>
          <p className="text-xs text-text-muted">
            Text preview shows the first 64 KiB. Download for the complete
            document.
          </p>
        </>
      ) : (
        <p className="rounded-lg bg-surface-card p-4 text-sm text-text-secondary">
          This format is available as a download. PDF, image and text documents
          can be previewed here.
        </p>
      )}
    </div>
  );
}

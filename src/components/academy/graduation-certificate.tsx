"use client";
import { BrandLogo } from "@/components/brand/brand-logo";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Award, Download, ExternalLink } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import {
  getMyCertificate,
  downloadCertificate,
  type Certificate,
} from "@/lib/api/certificates";
import { isKybernApiError } from "@/lib/errors";

export function CertificatePreview({
  certificate,
}: {
  certificate: Certificate;
}) {
  return (
    <div className="rounded-xl border border-action-primary/30 bg-surface-gold p-6 text-center text-text-primary">
      <BrandLogo width={184} className="mx-auto" />
      <Award
        aria-hidden="true"
        className="mx-auto mt-4 h-8 w-8 text-text-accent"
      />
      <p className="mt-3 text-xs uppercase tracking-widest text-text-secondary">
        Certificate of completion
      </p>
      <p className="font-display mt-4 break-words text-xl font-bold">
        {certificate.graduateName}
      </p>
      <p className="mt-2 text-xs text-text-secondary">
        has successfully completed
      </p>
      <p className="mt-2 break-words text-sm font-semibold">
        {certificate.courseName}
      </p>
      <p className="mt-5 text-xs text-text-secondary">
        Awarded{" "}
        {new Date(certificate.awardedAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })}
      </p>
      <p className="mt-3 break-all font-mono text-[10px] text-text-muted">
        {certificate.id}
      </p>
    </div>
  );
}

export function GraduationCertificate({
  enrollmentId,
}: {
  enrollmentId: string;
}) {
  const { user, isAuthenticated } = useAuth();
  const [feedback, setFeedback] = useState("");
  const record = useQuery({
    queryKey: ["certificate", user?.id, enrollmentId],
    queryFn: async () => {
      try {
        return (await getMyCertificate(enrollmentId)).data;
      } catch (error) {
        if (isKybernApiError(error) && error.status === 404) return null;
        throw error;
      }
    },
    enabled: isAuthenticated,
  });
  const download = useMutation({
    mutationFn: () => downloadCertificate(enrollmentId),
    onMutate: () => setFeedback(""),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `kybern-certificate-${record.data!.id}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setFeedback("Your certificate download is ready.");
    },
  });
  return (
    <section
      className="academy-card p-4 sm:p-5"
      aria-busy={record.isLoading || download.isPending}
    >
      <h2 className="font-display text-base font-bold">Your certificate</h2>
      <p className="mb-4 mt-1 text-xs leading-relaxed text-text-muted">
        Awarded when your graduation is approved.
      </p>
      {record.isLoading ? (
        <div
          role="status"
          className="animate-pulse rounded-xl bg-surface-soft p-12 text-center text-sm"
        >
          Loading certificate…
        </div>
      ) : record.isError ? (
        <div role="alert" className="text-sm">
          <p>
            {isKybernApiError(record.error) && record.error.status === 403
              ? "Your account cannot access this certificate."
              : "We couldn’t load your certificate."}
          </p>
          <button
            className="academy-outline mt-3"
            onClick={() => void record.refetch()}
          >
            Try again
          </button>
        </div>
      ) : !record.data ? (
        <div className="rounded-xl border border-dashed border-border-default p-6 text-center">
          <Award
            aria-hidden="true"
            className="mx-auto h-8 w-8 text-text-muted"
          />
          <p className="mt-3 text-sm font-semibold">Your next milestone</p>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            Your certificate will appear here once the Academy approves your
            graduation. Follow your capstone review above.
          </p>
        </div>
      ) : (
        <>
          <CertificatePreview certificate={record.data} />
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="academy-button"
              disabled={download.isPending}
              onClick={() => download.mutate()}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {download.isPending ? "Preparing PDF…" : "Download PDF"}
            </button>
            <Link
              className="academy-outline"
              href={`/verify/${record.data.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Verify certificate
              <span className="sr-only"> (opens a new tab)</span>
            </Link>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-text-muted">
            Verification shares your recorded name, course, award date and
            certificate ID. Account name edits do not change an awarded
            certificate.
          </p>
        </>
      )}
      {download.isError && (
        <p role="alert" className="mt-3 text-xs text-status-danger">
          The download failed. Your certificate is still available; please try
          again.
        </p>
      )}
      <p role="status" className="mt-2 text-xs text-text-secondary">
        {feedback}
      </p>
    </section>
  );
}

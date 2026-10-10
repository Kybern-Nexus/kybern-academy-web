"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { verifyCertificate } from "@/lib/api/certificates";
import { isKybernApiError } from "@/lib/errors";
import { CertificatePreview } from "./graduation-certificate";

export function CertificateVerification({ id }: { id: string }) {
  const query = useQuery({
    queryKey: ["public-certificate", id],
    queryFn: () => verifyCertificate(id),
    retry: false,
  });
  const missing = isKybernApiError(query.error) && query.error.status === 404;
  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <p className="academy-eyebrow">Kybern Academy credentials</p>
      <h1 className="font-display mt-3 text-3xl font-bold tracking-tight">
        Certificate verification
      </h1>
      <p className="mb-8 mt-3 text-sm leading-relaxed text-text-secondary">
        Confirm a graduate’s award directly with Kybern Academy.
      </p>
      {query.isPending ? (
        <div
          role="status"
          className="academy-card animate-pulse p-12 text-center"
        >
          Checking certificate…
        </div>
      ) : query.isError ? (
        <div className="academy-card p-8" role="alert">
          <h2 className="text-lg font-bold">
            {missing
              ? "Certificate not found"
              : "Verification is temporarily unavailable"}
          </h2>
          <p className="mt-3 text-sm text-text-secondary">
            {missing
              ? "Check the certificate ID or ask the graduate for their verification link. We couldn’t find an approved award for this ID."
              : "We couldn’t confirm this award right now. Please try again."}
          </p>
          {!missing && (
            <button
              className="academy-button mt-4"
              onClick={() => void query.refetch()}
            >
              Try again
            </button>
          )}
        </div>
      ) : (
        <>
          <div
            role="status"
            className="mb-4 flex gap-3 rounded-xl bg-surface-sage p-4 text-text-sage"
          >
            <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Verified by Kybern Academy</h2>
              <p className="mt-1 text-xs">
                This certificate matches an approved graduation record.
              </p>
            </div>
          </div>
          <CertificatePreview certificate={query.data.data} />
          <p className="mt-4 text-xs leading-relaxed text-text-muted">
            This verifies the Academy’s completion award. It does not disclose
            the graduate’s account, application or academic feedback.
          </p>
        </>
      )}
      <Link href="/" className="academy-link mt-8 inline-flex">
        Explore Kybern Academy →
      </Link>
    </section>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { confirmApplicationAccess } from "@/lib/api/academy";
import { setCsrfToken } from "@/lib/auth/csrf";
import { KybernApiError } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { PageHeader } from "@/components/ui/page-header";
import { ShieldCheck, AlertCircle, Loader2, RefreshCw } from "lucide-react";

let parsed = false;
let capturedToken: string | null = null;

function getHashTokenSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  if (!parsed) {
    parsed = true;
    const hashStr = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;
    const params = new URLSearchParams(hashStr);
    const raw = params.get("token");

    // Immediately remove hash from browser history before API interaction
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
    capturedToken = raw && raw.trim().length > 0 ? raw.trim() : null;
  }
  return capturedToken;
}

export function resetHashTokenSnapshotForTesting(): void {
  parsed = false;
  capturedToken = null;
}

export default function ConfirmPage() {
  const router = useRouter();

  const token = React.useSyncExternalStore(
    () => () => {},
    getHashTokenSnapshot,
    () => null
  );

  const { isLoading, isSuccess, error, refetch } = useQuery({
    queryKey: ["confirm-applicant-access", token],
    queryFn: async () => {
      const response = await confirmApplicationAccess(token!);
      if (response?.data?.csrfToken) {
        setCsrfToken(response.data.csrfToken);
      }
      return response;
    },
    enabled: Boolean(token),
    retry: false,
  });

  React.useEffect(() => {
    if (isSuccess) {
      const search =
        typeof window !== "undefined" ? window.location.search : "";
      const targetUrl = search
        ? `/apply/application${search}`
        : "/apply/application";
      router.replace(targetUrl);
    }
  }, [isSuccess, router]);

  const isInvalidLink =
    !token ||
    (error instanceof KybernApiError &&
      [400, 401, 403, 404].includes(error.status));

  const isServiceError = Boolean(error && !isInvalidLink);

  return (
    <div className="min-h-[calc(100vh-14rem)]">
      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <PageHeader
          title="Verifying Admissions Session"
          description="Authenticating your Kybern Academy application through our passwordless gateway."
        />
      </div>

      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="rounded-card border border-border-default bg-surface-raised p-8 shadow-xs">
          {isLoading && Boolean(token) && (
            <div
              className="flex flex-col items-center justify-center space-y-4 py-8 text-center"
              role="status"
              aria-live="polite"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-overlay text-action-gold animate-spin">
                <Loader2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-text-primary">
                  Verifying your admissions link...
                </h2>
                <p className="text-sm text-text-secondary">
                  Establishing a secure, encrypted applicant session with Kybern Gateway.
                </p>
              </div>
            </div>
          )}

          {isSuccess && (
            <div
              className="flex flex-col items-center justify-center space-y-4 py-8 text-center"
              role="status"
              aria-live="polite"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-status-success/10 text-status-success">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-text-primary">
                  Session verified
                </h2>
                <p className="text-sm text-text-secondary">
                  Redirecting to your application workspace...
                </p>
              </div>
            </div>
          )}

          {isInvalidLink && !isLoading && (
            <div
              className="space-y-6 text-center py-4"
              role="alert"
              aria-live="assertive"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-error/10 text-status-danger">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <StatusBadge status="danger" size="sm">
                  Invalid Link
                </StatusBadge>
                <h2 className="text-xl font-bold tracking-tight text-text-primary">
                  This access link is invalid or has expired
                </h2>
                <p className="text-sm text-text-secondary max-w-md mx-auto leading-relaxed">
                  Admissions access links are single-use and expire after a short
                  window. Please request a new access link with your email address.
                </p>
              </div>

              <div className="pt-4 border-t border-border-default flex items-center justify-center">
                <Link href="/apply">
                  <Button variant="primary" size="md">
                    Request new access link
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {isServiceError && !isLoading && (
            <div
              className="space-y-6 text-center py-4"
              role="alert"
              aria-live="assertive"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-warning/10 text-status-warning">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <StatusBadge status="warning" size="sm">
                  Service Error
                </StatusBadge>
                <h2 className="text-xl font-bold tracking-tight text-text-primary">
                  We couldn’t verify your access link right now
                </h2>
                <p className="text-sm text-text-secondary max-w-md mx-auto leading-relaxed">
                  Admissions authentication is temporarily unreachable. Please try again shortly.
                </p>
              </div>

              <div className="pt-4 border-t border-border-default flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    void refetch();
                  }}
                >
                  <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
                  Retry verification
                </Button>
                <Link href="/apply">
                  <Button variant="primary" size="md">
                    Request new access link
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

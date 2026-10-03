"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { confirmApplicationAccess } from "@/lib/api/academy";
import { setCsrfToken } from "@/lib/auth/csrf";
import { KybernApiError } from "@/lib/errors";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  AlertCircle,
  Loader2,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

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
    <div className="min-h-[calc(100vh-14rem)] py-10 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 pt-4 sm:px-6 lg:px-8">
        <PageHeader
          title="Verifying Admissions Session"
          description="Authenticating your Kybern Academy application through our passwordless gateway."
        />
      </div>

      <div className="mx-auto max-w-xl px-4 py-8 sm:px-6">
        <div className="panel rounded-2xl border border-border-default bg-surface-raised p-8 shadow-xs">
          {isLoading && Boolean(token) && (
            <div
              className="flex flex-col items-center justify-center space-y-4 py-6 text-center"
              role="status"
              aria-live="polite"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="brand text-lg font-bold text-text-primary">
                  Verifying your admissions link...
                </h2>
                <p className="text-xs text-text-secondary max-w-sm">
                  Establishing a secure, encrypted applicant session with Kybern Gateway.
                </p>
              </div>

              <div className="mt-4 w-full max-w-xs space-y-2 rounded-xl border border-border-default bg-surface-subtle/50 p-3.5 text-left text-xs text-text-secondary">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Confirming link</span>
                </div>
                <div className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#c39a3b]" aria-hidden="true" />
                  <span>Starting secure session</span>
                </div>
              </div>
            </div>
          )}

          {isSuccess && (
            <div
              className="flex flex-col items-center justify-center space-y-4 py-6 text-center"
              role="status"
              aria-live="polite"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="brand text-lg font-bold text-text-primary">
                  Session verified
                </h2>
                <p className="text-xs text-text-secondary">
                  Redirecting to your application workspace...
                </p>
              </div>
            </div>
          )}

          {isInvalidLink && !isLoading && (
            <div
              className="space-y-5 text-center py-4"
              role="alert"
              aria-live="assertive"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-center">
                  <StatusBadge status="danger" size="sm">
                    Invalid Link
                  </StatusBadge>
                </div>
                <h2 className="brand text-xl font-bold tracking-tight text-text-primary">
                  This access link is invalid or has expired
                </h2>
                <p className="text-xs text-text-secondary max-w-md mx-auto leading-relaxed">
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
              className="space-y-5 text-center py-4"
              role="alert"
              aria-live="assertive"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-warning/10 text-status-warning">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-center">
                  <StatusBadge status="warning" size="sm">
                    Service Error
                  </StatusBadge>
                </div>
                <h2 className="brand text-xl font-bold tracking-tight text-text-primary">
                  We couldn’t verify your access link right now
                </h2>
                <p className="text-xs text-text-secondary max-w-md mx-auto leading-relaxed">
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

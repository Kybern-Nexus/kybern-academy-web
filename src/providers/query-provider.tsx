"use client";

import * as React from "react";
import {
  QueryClient,
  QueryClientProvider,
  MutationCache,
  QueryCache,
} from "@tanstack/react-query";
import { isKybernApiError } from "@/lib/errors";
import { subscribeToSessionExpired } from "@/lib/auth/session-event";

function handleSessionExpired(client: QueryClient) {
  client.setQueryData(["auth", "me"], null);
  client.removeQueries({ queryKey: ["enrollments"] });
  if (typeof window !== "undefined") {
    const pathname = window.location.pathname;
    if (
      pathname.startsWith("/learn") ||
      pathname.startsWith("/instructor")
    ) {
      const redirect = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      // Global 401 interceptor requires full hard reload to login
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `/login?redirect=${redirect}`;
    }
  }
}

function makeQueryClient(): QueryClient {
  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (isKybernApiError(error) && error.status === 401) {
          handleSessionExpired(client);
        }
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        if (isKybernApiError(error) && error.status === 401) {
          handleSessionExpired(client);
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute default stale time for read queries
        gcTime: 5 * 60 * 1000, // 5 minutes cache retention
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          // Never retry client/auth/permission/conflict errors
          if (isKybernApiError(error)) {
            if ([400, 401, 403, 404, 409, 422].includes(error.status)) {
              return false;
            }
          }
          return failureCount < 2;
        },
      },
      mutations: {
        retry: false, // Per Playbook: mutations must never be retried blindly
      },
    },
  });
  return client;
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient(): QueryClient {
  if (typeof window === "undefined") {
    // Server: always create a new QueryClient
    return makeQueryClient();
  }
  // Browser: keep singleton
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  React.useEffect(() => {
    return subscribeToSessionExpired(() => {
      handleSessionExpired(queryClient);
    });
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

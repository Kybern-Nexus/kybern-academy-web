"use client";

import * as React from "react";
import {
  QueryClient,
  QueryClientProvider,
  MutationCache,
  QueryCache,
} from "@tanstack/react-query";
import { isKybernApiError } from "@/lib/errors";

function makeQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (isKybernApiError(error) && error.status === 401) {
          // Session expired/invalid
        }
      },
    }),
    mutationCache: new MutationCache({
      onError: () => {
        // Individual mutations handle their own user feedback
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

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

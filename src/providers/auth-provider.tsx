"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isAuthError } from "@/lib/errors";
import { subscribeToSessionExpired } from "@/lib/auth/session-event";
import {
  getCurrentUser,
  login as apiLogin,
  logout as apiLogout,
  changeFirstLoginPassword as apiChangeFirstLoginPassword,
  type User,
  type CurrentUserData,
  type LoginRequest,
  type LoginData,
  type FirstLoginPasswordRequest,
} from "@/lib/api/auth";

export interface AuthContextValue {
  user: User | null;
  sessionId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionError: Error | null;
  login: (credentials: LoginRequest) => Promise<LoginData>;
  mustChangePassword: boolean;
  changeFirstLoginPassword: (
    request: FirstLoginPasswordRequest,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  useEffect(() => {
    return subscribeToSessionExpired(() => {
      void queryClient.cancelQueries();
      queryClient.removeQueries({
        predicate: (query) =>
          query.queryKey[0] !== "auth" || query.queryKey[1] !== "me",
      });
      queryClient.setQueryData(["auth", "me"], null);
    });
  }, [queryClient]);

  const { data, isLoading, error, refetch } = useQuery<
    CurrentUserData | null,
    Error
  >({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      try {
        return await getCurrentUser();
      } catch (error) {
        if (isAuthError(error)) return null;
        throw error;
      }
    },
    retry: false,
    refetchOnWindowFocus: "always",
    staleTime: 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      await queryClient.cancelQueries();
      const loginData = await apiLogin(credentials);
      queryClient.removeQueries({
        predicate: (query) =>
          query.queryKey[0] !== "auth" || query.queryKey[1] !== "me",
      });
      // Immediately set user query cache
      queryClient.setQueryData(["auth", "me"], {
        user: loginData.user,
        sessionId: "active",
        mustChangePassword: loginData.mustChangePassword,
      });
      // Invalidate enrollments so dashboard reflects freshly logged in learner
      await queryClient.invalidateQueries({ queryKey: ["enrollments", "me"] });
      return loginData;
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      try {
        await apiLogout();
      } catch (error) {
        if (!isAuthError(error)) throw error;
      }
      await queryClient.cancelQueries();
      queryClient.removeQueries({
        predicate: (query) =>
          query.queryKey[0] !== "auth" || query.queryKey[1] !== "me",
      });
      queryClient.setQueryData(["auth", "me"], null);
    },
  });

  const handleLogin = useCallback(
    async (credentials: LoginRequest) => {
      return await loginMutation.mutateAsync(credentials);
    },
    [loginMutation],
  );

  const handleLogout = useCallback(async () => {
    await logoutMutation.mutateAsync();
  }, [logoutMutation]);

  const handleFirstLoginPasswordChange = useCallback(
    async (request: FirstLoginPasswordRequest) => {
      await apiChangeFirstLoginPassword(request);
      queryClient.removeQueries({
        predicate: (query) =>
          query.queryKey[0] !== "auth" || query.queryKey[1] !== "me",
      });
      queryClient.setQueryData(["auth", "me"], null);
    },
    [queryClient],
  );

  const handleRefetch = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: data?.user || null,
      sessionId: data?.sessionId || null,
      isLoading,
      sessionError: error,
      isAuthenticated: Boolean(data?.user),
      login: handleLogin,
      mustChangePassword: data?.mustChangePassword ?? false,
      changeFirstLoginPassword: handleFirstLoginPasswordChange,
      logout: handleLogout,
      refetchUser: handleRefetch,
    }),
    [
      data,
      error,
      isLoading,
      handleLogin,
      handleFirstLoginPasswordChange,
      handleLogout,
      handleRefetch,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

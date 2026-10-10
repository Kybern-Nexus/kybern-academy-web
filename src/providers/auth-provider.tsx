"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useMemo,
  useState,
  useEffect,
  useSyncExternalStore,
} from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
  login: (credentials: LoginRequest) => Promise<LoginData>;
  mustChangePassword: boolean;
  changeFirstLoginPassword: (
    request: FirstLoginPasswordRequest,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refetchUser: () => Promise<void>;
}

const subscribeToSessionChanges = (notify: () => void) => {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const persistedPasswordChange = useSyncExternalStore(
    subscribeToSessionChanges,
    () => window.sessionStorage.getItem("kybern.mustChangePassword") === "true",
    () => false,
  );

  useEffect(() => {
    return subscribeToSessionExpired(() => {
      queryClient.setQueryData(["auth", "me"], null);
      setMustChangePassword(false);
      window.sessionStorage.removeItem("kybern.mustChangePassword");
    });
  }, [queryClient]);

  const { data, isLoading, refetch } = useQuery<CurrentUserData | null, Error>({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      try {
        return await getCurrentUser();
      } catch {
        // Unauthenticated or network error defaults to null session
        return null;
      }
    },
    retry: false,
    staleTime: 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const loginData = await apiLogin(credentials);
      setMustChangePassword(loginData.mustChangePassword);
      if (loginData.mustChangePassword) {
        window.sessionStorage.setItem("kybern.mustChangePassword", "true");
      } else {
        window.sessionStorage.removeItem("kybern.mustChangePassword");
      }
      // Immediately set user query cache
      queryClient.setQueryData(["auth", "me"], {
        user: loginData.user,
        sessionId: "active",
      });
      // Invalidate enrollments so dashboard reflects freshly logged in learner
      await queryClient.invalidateQueries({ queryKey: ["enrollments", "me"] });
      return loginData;
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiLogout();
      queryClient.clear();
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
    setMustChangePassword(false);
    window.sessionStorage.removeItem("kybern.mustChangePassword");
  }, [logoutMutation]);

  const handleFirstLoginPasswordChange = useCallback(
    async (request: FirstLoginPasswordRequest) => {
      await apiChangeFirstLoginPassword(request);
      queryClient.clear();
      queryClient.setQueryData(["auth", "me"], null);
      setMustChangePassword(false);
      window.sessionStorage.removeItem("kybern.mustChangePassword");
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
      isAuthenticated: Boolean(data?.user),
      login: handleLogin,
      mustChangePassword: mustChangePassword || persistedPasswordChange,
      changeFirstLoginPassword: handleFirstLoginPasswordChange,
      logout: handleLogout,
      refetchUser: handleRefetch,
    }),
    [
      data,
      isLoading,
      mustChangePassword,
      persistedPasswordChange,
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

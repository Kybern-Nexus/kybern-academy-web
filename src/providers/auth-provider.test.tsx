import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./auth-provider";
import { QueryProvider } from "./query-provider";
import * as api from "@/lib/api/auth";
import { notifySessionExpired } from "@/lib/auth/session-event";
import { KybernApiError } from "@/lib/errors";
vi.mock("@/lib/api/auth", () => ({
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  changeFirstLoginPassword: vi.fn(),
}));
const user = {
  id: "learner-1",
  email: "learner@example.test",
  status: "active" as const,
  createdAt: "2026-10-10T10:00:00Z",
  updatedAt: "2026-10-10T10:00:00Z",
};
const current = { user, sessionId: "session-1", mustChangePassword: false };
function Consumer() {
  const auth = useAuth();
  return (
    <>
      <p>
        {auth.isLoading
          ? "Checking"
          : auth.sessionError
            ? "Connection unavailable"
            : auth.isAuthenticated
              ? "Signed in"
              : "Signed out"}
      </p>
      <p>
        {auth.mustChangePassword
          ? "Password replacement required"
          : "Password ready"}
      </p>
      <button onClick={() => void auth.refetchUser()}>Retry</button>
      <button
        onClick={() =>
          void auth.login({ email: user.email, password: "synthetic-password" })
        }
      >
        Login
      </button>
      <button onClick={() => void auth.logout()}>Logout</button>
    </>
  );
}
function mount() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    </QueryClientProvider>,
  );
  return client;
}
beforeEach(() => {
  vi.resetAllMocks();
  window.sessionStorage.clear();
  vi.mocked(api.getCurrentUser).mockResolvedValue(current);
});
afterEach(cleanup);
describe("Academy session recovery and isolation", () => {
  it("preserves a connection failure as a retryable session error", async () => {
    vi.mocked(api.getCurrentUser).mockRejectedValueOnce(
      new TypeError("Offline"),
    );
    mount();
    expect(
      await screen.findByText("Connection unavailable"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Signed in")).toBeInTheDocument();
  });
  it("recognizes an unauthenticated response without treating it as a network failure", async () => {
    vi.mocked(api.getCurrentUser).mockRejectedValue(
      new KybernApiError({
        status: 401,
        code: "AUTHENTICATION_REQUIRED",
        message: "Sign in",
      }),
    );
    mount();
    expect(await screen.findByText("Signed out")).toBeInTheDocument();
  });
  it("clears every cached account query when the session expires", async () => {
    let client: QueryClient;
    function Account() {
      const accountClient = useQueryClient();
      useEffect(() => {
        client = accountClient;
      }, [accountClient]);
      return <Consumer />;
    }
    render(
      <QueryProvider>
        <AuthProvider>
          <Account />
        </AuthProvider>
      </QueryProvider>,
    );
    await screen.findByText("Signed in");
    client!.setQueryData(["assignment", "private"], {
      feedback: "Synthetic feedback",
    });
    client!.setQueryData(["certificate", "private"], {
      name: "Synthetic learner",
    });
    notifySessionExpired();
    await screen.findByText("Signed out");
    expect(client!.getQueryData(["assignment", "private"])).toBeUndefined();
    expect(client!.getQueryData(["certificate", "private"])).toBeUndefined();
  });
  it("clears the previous account cache before completing a new login", async () => {
    vi.mocked(api.login).mockResolvedValue({
      user,
      csrfToken: "synthetic-csrf",
      sessionExpiresAt: "2026-10-11T10:00:00Z",
      mustChangePassword: false,
    });
    const client = mount();
    await screen.findByText("Signed in");
    client.setQueryData(["private", "previous-account"], {
      name: "Synthetic previous account",
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() =>
      expect(
        client.getQueryData(["private", "previous-account"]),
      ).toBeUndefined(),
    );
  });
});

it("restores the server password restriction after a fresh browser load", async () => {
  vi.mocked(api.getCurrentUser).mockResolvedValue({
    ...current,
    mustChangePassword: true,
  });
  mount();
  expect(
    await screen.findByText("Password replacement required"),
  ).toBeInTheDocument();
});

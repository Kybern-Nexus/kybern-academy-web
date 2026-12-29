import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LoginPage from "./page";
import * as authHook from "@/hooks/use-auth";
import * as authApi from "@/lib/api/auth";

const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
  useSearchParams: () => ({
    get: vi.fn().mockReturnValue(null),
  }),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockPush.mockReset();
    mockReplace.mockReset();
    vi.spyOn(authApi, "getWorkspaceAccess").mockResolvedValue({
      learner: true,
      instructor: false,
      admin: false,
    });
  });

  it("renders login form with email and password inputs", () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: null,
      sessionId: null,
      isLoading: false,
      isAuthenticated: false,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    render(<LoginPage />);

    expect(screen.getByText(/Sign in to Workspace/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password/i)).toBeInTheDocument();
  });

  it("routes an already signed-in instructor to the teaching workspace", async () => {
    vi.mocked(authApi.getWorkspaceAccess).mockResolvedValue({
      learner: false,
      instructor: true,
      admin: false,
    });
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "test@example.com",
        status: "active",
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      },
      sessionId: "s1",
      isLoading: false,
      isAuthenticated: true,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    render(<LoginPage />);
    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith("/instructor"),
    );
  });

  it("calls login and redirects on submit", async () => {
    const loginMock = vi.fn().mockResolvedValue({
      user: { id: "u1", email: "test@example.com" },
      csrfToken: "csrf1",
      sessionExpiresAt: "2026-10-02",
      mustChangePassword: false,
    });

    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: null,
      sessionId: null,
      isLoading: false,
      isAuthenticated: false,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: loginMock,
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "learner@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: "ValidPassword123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        email: "learner@example.com",
        password: "ValidPassword123!",
      });
      expect(mockReplace).toHaveBeenCalledWith("/learn");
    });
  });

  it("displays error message on failed login", async () => {
    const loginMock = vi
      .fn()
      .mockRejectedValue(new Error("Invalid email or password"));

    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: null,
      sessionId: null,
      isLoading: false,
      isAuthenticated: false,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: loginMock,
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "learner@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: "WrongPassword123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Invalid email or password/i),
      ).toBeInTheDocument();
    });
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SetPasswordPage from "./page";
import * as authApi from "@/lib/api/auth";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe("SetPasswordPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.location.hash = "";
  });

  it("renders missing token view when no hash fragment is provided", () => {
    render(<SetPasswordPage />);
    expect(screen.getByText(/Missing Password Setup Link/i)).toBeInTheDocument();
  });

  it("extracts token from hash, cleans history, and displays password form", () => {
    window.location.hash = "#token=secret_token_12345678901234567890123456789012345";
    const replaceStateSpy = vi.spyOn(window.history, "replaceState");

    render(<SetPasswordPage />);

    expect(screen.getByText(/Set your password/i)).toBeInTheDocument();
    expect(replaceStateSpy).toHaveBeenCalledWith(null, "", window.location.pathname);
  });

  it("validates password length and matching confirmation before enabling submit", async () => {
    window.location.hash = "#token=secret_token_12345678901234567890123456789012345";

    render(<SetPasswordPage />);

    const submitBtn = screen.getByRole("button", { name: /Save Password & Activate/i });
    expect(submitBtn).toBeDisabled();

    const passwordInput = screen.getByLabelText(/New Password/i);
    const confirmInput = screen.getByLabelText(/Confirm Password/i);

    // Too short (less than 15)
    fireEvent.change(passwordInput, { target: { value: "ShortPass123!" } });
    fireEvent.change(confirmInput, { target: { value: "ShortPass123!" } });
    expect(submitBtn).toBeDisabled();

    // Valid 15+ characters with uppercase, lowercase, numbers/symbols, matching
    fireEvent.change(passwordInput, { target: { value: "SuperLongValidPassword123!" } });
    fireEvent.change(confirmInput, { target: { value: "SuperLongValidPassword123!" } });

    expect(submitBtn).toBeEnabled();
  });

  it("successfully calls confirmPasswordSetup and transitions to success view", async () => {
    window.location.hash = "#token=secret_token_12345678901234567890123456789012345";
    const confirmSpy = vi.spyOn(authApi, "confirmPasswordSetup").mockResolvedValue(undefined);

    render(<SetPasswordPage />);

    const passwordInput = screen.getByLabelText(/New Password/i);
    const confirmInput = screen.getByLabelText(/Confirm Password/i);

    fireEvent.change(passwordInput, { target: { value: "SuperLongValidPassword123!" } });
    fireEvent.change(confirmInput, { target: { value: "SuperLongValidPassword123!" } });

    const submitBtn = screen.getByRole("button", { name: /Save Password & Activate/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalledWith({
        token: "secret_token_12345678901234567890123456789012345",
        newPassword: "SuperLongValidPassword123!",
      });
      expect(screen.getByText(/Password Set Successfully/i)).toBeInTheDocument();
    });
  });
});

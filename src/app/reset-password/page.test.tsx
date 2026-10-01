import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ResetPasswordPage from "./page";
import * as authApi from "@/lib/api/auth";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe("ResetPasswordPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.location.hash = "";
  });

  it("renders missing reset link notice when no hash token is present", () => {
    render(<ResetPasswordPage />);
    expect(screen.getByText(/Missing Password Reset Link/i)).toBeInTheDocument();
  });

  it("renders reset form when token is present in hash fragment", () => {
    window.location.hash = "#token=valid_reset_token_43_chars_long_xyz____";
    render(<ResetPasswordPage />);

    expect(screen.getByText(/Choose a new password/i)).toBeInTheDocument();
  });

  it("submits new password to confirmPasswordReset and renders success state", async () => {
    window.location.hash = "#token=valid_reset_token_43_chars_long_xyz____";
    const resetSpy = vi.spyOn(authApi, "confirmPasswordReset").mockResolvedValue(undefined);

    render(<ResetPasswordPage />);

    const passwordInput = screen.getByLabelText(/New Password/i);
    const confirmInput = screen.getByLabelText(/Confirm Password/i);

    fireEvent.change(passwordInput, { target: { value: "NewSecurePassword123!" } });
    fireEvent.change(confirmInput, { target: { value: "NewSecurePassword123!" } });

    const submitBtn = screen.getByRole("button", { name: /Confirm New Password/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(resetSpy).toHaveBeenCalledWith({
        token: "valid_reset_token_43_chars_long_xyz____",
        newPassword: "NewSecurePassword123!",
      });
      expect(screen.getByText(/Password Reset Complete/i)).toBeInTheDocument();
    });
  });
});

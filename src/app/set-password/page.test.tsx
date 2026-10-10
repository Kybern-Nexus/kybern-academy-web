import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import SetPasswordPage from "./page";
import * as authApi from "@/lib/api/auth";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

afterEach(cleanup);
describe("SetPasswordPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.location.hash = "";
  });

  it("renders missing token view when no hash fragment is provided", () => {
    render(<SetPasswordPage />);
    expect(
      screen.getByText(/Missing Password Setup Link/i),
    ).toBeInTheDocument();
  });

  it("extracts token from hash, cleans history, and displays password form", () => {
    window.location.hash =
      "#token=secret_token_12345678901234567890123456789012345";
    const replaceStateSpy = vi.spyOn(window.history, "replaceState");

    render(<SetPasswordPage />);

    expect(screen.getByText(/Set your password/i)).toBeInTheDocument();
    expect(window.location.hash).toBe("");
    expect(replaceStateSpy).toHaveBeenCalled();
  });

  it("validates password length and matching confirmation before enabling submit", async () => {
    window.location.hash =
      "#token=secret_token_12345678901234567890123456789012345";

    render(<SetPasswordPage />);

    const submitBtn = screen.getByRole("button", {
      name: /Save Password & Activate/i,
    });
    expect(submitBtn).toBeDisabled();

    const passwordInput = screen.getByLabelText(/New Password/i);
    const confirmInput = screen.getByLabelText(/Confirm Password/i);

    // Too short (less than 15)
    fireEvent.change(passwordInput, { target: { value: "ShortPass123!" } });
    fireEvent.change(confirmInput, { target: { value: "ShortPass123!" } });
    expect(submitBtn).toBeDisabled();

    // Valid 15+ characters with uppercase, lowercase, numbers/symbols, matching
    fireEvent.change(passwordInput, {
      target: { value: "SuperLongValidPassword123!" },
    });
    fireEvent.change(confirmInput, {
      target: { value: "SuperLongValidPassword123!" },
    });

    expect(submitBtn).toBeEnabled();
  });

  it("successfully calls confirmPasswordSetup and transitions to success view", async () => {
    window.location.hash =
      "#token=secret_token_12345678901234567890123456789012345";
    const confirmSpy = vi
      .spyOn(authApi, "confirmPasswordSetup")
      .mockResolvedValue(undefined);

    render(<SetPasswordPage />);

    const passwordInput = screen.getByLabelText(/New Password/i);
    const confirmInput = screen.getByLabelText(/Confirm Password/i);

    fireEvent.change(passwordInput, {
      target: { value: "SuperLongValidPassword123!" },
    });
    fireEvent.change(confirmInput, {
      target: { value: "SuperLongValidPassword123!" },
    });

    const submitBtn = screen.getByRole("button", {
      name: /Save Password & Activate/i,
    });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalledWith({
        token: "secret_token_12345678901234567890123456789012345",
        newPassword: "SuperLongValidPassword123!",
      });
      expect(
        screen.getByText(/Password Set Successfully/i),
      ).toBeInTheDocument();
    });
  });
  it("accepts a long lowercase passphrase as permitted by the API", async () => {
    window.location.hash = "#token=" + "a".repeat(43);
    const confirm = vi
      .spyOn(authApi, "confirmPasswordSetup")
      .mockResolvedValue(undefined);
    render(<SetPasswordPage />);
    const password = "a long learner passphrase";
    fireEvent.change(screen.getByLabelText(/New Password/i), {
      target: { value: password },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: password },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Save Password & Activate/i }),
    );
    await waitFor(() =>
      expect(confirm).toHaveBeenCalledWith({
        token: "a".repeat(43),
        newPassword: password,
      }),
    );
  });
  it("retains the setup token during a transport retry and clears password fields on success", async () => {
    window.history.replaceState(
      null,
      "",
      "/set-password#token=" + "a".repeat(43),
    );
    const confirm = vi
      .spyOn(authApi, "confirmPasswordSetup")
      .mockRejectedValueOnce(new Error("Network unavailable"))
      .mockResolvedValueOnce(undefined);
    render(<SetPasswordPage />);
    const password = "a long learner passphrase";
    fireEvent.change(screen.getByLabelText(/New Password/i), {
      target: { value: password },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: password },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Save Password & Activate/i }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Network unavailable",
    );
    expect(window.location.hash).toBe("");
    fireEvent.click(
      screen.getByRole("button", { name: /Save Password & Activate/i }),
    );
    expect(
      await screen.findByText(/Password Set Successfully/i),
    ).toBeInTheDocument();
    expect(confirm).toHaveBeenLastCalledWith({
      token: "a".repeat(43),
      newPassword: password,
    });
    expect(screen.queryByLabelText(/New Password/i)).not.toBeInTheDocument();
  });
  it("blocks passwords exceeding the API maximum", () => {
    window.history.replaceState(
      null,
      "",
      "/set-password#token=" + "a".repeat(43),
    );
    render(<SetPasswordPage />);
    fireEvent.change(screen.getByLabelText(/New Password/i), {
      target: { value: "a".repeat(1025) },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: "a".repeat(1025) },
    });
    expect(
      screen.getByRole("button", { name: /Save Password & Activate/i }),
    ).toBeDisabled();
  });
});

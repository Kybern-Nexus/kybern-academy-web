import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import FirstLoginPasswordPage from "./page";

const state = vi.hoisted(() => ({
  isLoading: false,
  isAuthenticated: true,
  changeFirstLoginPassword: vi.fn(),
  logout: vi.fn(),
  replace: vi.fn(),
  redirect: "/instructor",
}));
vi.mock("@/hooks/use-auth", () => ({ useAuth: () => state }));
vi.mock("next/navigation", () => ({
  useRouter: () => state,
  useSearchParams: () => new URLSearchParams({ redirect: state.redirect }),
}));
vi.mock("@/components/auth/instructor-access-layout", () => ({
  InstructorAccessLayout: ({ children }: { children: React.ReactNode }) => (
    <main>{children}</main>
  ),
}));
const currentPassword = "invitation password example";
const newPassword = "permanent password example";
function fill(next = newPassword, confirm = next) {
  fireEvent.change(screen.getByLabelText(/^First password/), {
    target: { value: currentPassword },
  });
  fireEvent.change(screen.getByLabelText(/^New permanent password/), {
    target: { value: next },
  });
  fireEvent.change(screen.getByLabelText(/^Confirm new password/), {
    target: { value: confirm },
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  state.isLoading = false;
  state.isAuthenticated = true;
  state.redirect = "/instructor";
});
afterEach(cleanup);
describe("instructor first login", () => {
  it("waits for session restoration and redirects unauthenticated visitors", async () => {
    state.isLoading = true;
    const view = render(<FirstLoginPasswordPage />);
    expect(
      screen.queryByRole("button", { name: /Update password/ }),
    ).not.toBeInTheDocument();
    expect(state.replace).not.toHaveBeenCalled();
    state.isLoading = false;
    state.isAuthenticated = false;
    view.rerender(<FirstLoginPasswordPage />);
    await waitFor(() =>
      expect(state.replace).toHaveBeenCalledWith(
        "/login?redirect=%2Finstructor",
      ),
    );
  });
  it("rejects the original password and mismatched confirmation before calling the API", async () => {
    render(<FirstLoginPasswordPage />);
    fill(currentPassword);
    fireEvent.click(screen.getByRole("button", { name: /Update password/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /different from your first password/,
    );
    fill(newPassword, "different permanent password");
    fireEvent.click(screen.getByRole("button", { name: /Update password/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/don’t match/);
    expect(state.changeFirstLoginPassword).not.toHaveBeenCalled();
  });
  it("requires fresh sign-in after a successful change and keeps an external redirect out", async () => {
    state.redirect = "https://example.test";
    render(<FirstLoginPasswordPage />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: /Update password/ }));
    await waitFor(() =>
      expect(state.changeFirstLoginPassword).toHaveBeenCalledWith({
        currentPassword,
        newPassword,
      }),
    );
    await waitFor(() =>
      expect(state.replace).toHaveBeenCalledWith(
        "/login?redirect=%2Finstructor&passwordChanged=1",
      ),
    );
  });
  it("keeps the form available after a failed change and confirms logout before navigation", async () => {
    state.changeFirstLoginPassword.mockRejectedValueOnce(
      new Error("Connection unavailable"),
    );
    state.logout.mockRejectedValueOnce(new Error("Connection unavailable"));
    render(<FirstLoginPasswordPage />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: /Update password/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /couldn’t update your password/,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Sign out and return to sign in" }),
    );
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        /couldn’t safely end this session/,
      ),
    );
    expect(state.replace).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: "Sign out and return to sign in" }),
    );
    await waitFor(() =>
      expect(state.replace).toHaveBeenCalledWith(
        "/login?redirect=%2Finstructor",
      ),
    );
  });
});

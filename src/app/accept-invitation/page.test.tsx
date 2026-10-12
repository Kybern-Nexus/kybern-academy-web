import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import AcceptInvitationPage from "./page";
import { acceptInvitation } from "@/lib/api/auth";

const navigation = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));
vi.mock("@/lib/api/auth", () => ({ acceptInvitation: vi.fn() }));
vi.mock("@/components/auth/instructor-access-layout", () => ({
  InstructorAccessLayout: ({ children }: { children: React.ReactNode }) => (
    <main>{children}</main>
  ),
}));
const token = "a".repeat(43);
const password = "first teaching password 2026";
function fill(passwordConfirmation = password) {
  fireEvent.change(screen.getByLabelText(/Create Password/), {
    target: { value: password },
  });
  fireEvent.change(screen.getByLabelText(/Confirm Password/), {
    target: { value: passwordConfirmation },
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  window.history.replaceState(null, "", `/accept-invitation#token=${token}`);
});
afterEach(cleanup);

describe("instructor invitation acceptance", () => {
  it("authenticates an existing account without submitting a replacement password", async () => {
    render(<AcceptInvitationPage />);
    fireEvent.click(
      await screen.findByLabelText("I already have a Kybern account"),
    );
    expect(screen.queryByLabelText(/Confirm Password/)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Current password/), {
      target: { value: "existing-pass" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Accept invitation" }));
    await waitFor(() =>
      expect(acceptInvitation).toHaveBeenCalledWith({
        token,
        currentPassword: "existing-pass",
      }),
    );
    expect(await screen.findByText(/Invitation accepted!/)).toBeInTheDocument();
  });
  it("captures and removes the private link while retaining it across Strict Mode subscriptions", async () => {
    render(
      <StrictMode>
        <AcceptInvitationPage />
      </StrictMode>,
    );
    await screen.findByLabelText(/Create Password/);
    expect(window.location.hash).toBe("");
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Accept invitation" }));
    await waitFor(() =>
      expect(acceptInvitation).toHaveBeenCalledWith({ token, password }),
    );
    expect(await screen.findByText(/Invitation accepted!/)).toBeInTheDocument();
    expect(window.sessionStorage.length).toBe(0);
    expect(window.localStorage.length).toBe(0);
  });
  it("hydrates the emailed link without rendering a different server form", async () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(<AcceptInvitationPage />);
    expect(container).toHaveTextContent("Checking your invitation…");
    document.body.append(container);
    const recoverable = vi.fn();
    let root: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, <AcceptInvitationPage />, {
        onRecoverableError: recoverable,
      });
    });
    expect(screen.getByLabelText(/Create Password/)).toBeInTheDocument();
    expect(recoverable).not.toHaveBeenCalled();
    await act(async () => root.unmount());
    container.remove();
  });
  it("supports older query links and removes their token before API interaction", async () => {
    window.history.replaceState(
      null,
      "",
      `/accept-invitation?token=${token}&source=academy`,
    );
    render(<AcceptInvitationPage />);
    await screen.findByLabelText(/Create Password/);
    expect(window.location.search).toBe("?source=academy");
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Accept invitation" }));
    await waitFor(() =>
      expect(acceptInvitation).toHaveBeenCalledWith({ token, password }),
    );
  });
  it("does not accept a missing link or mismatched password", async () => {
    window.history.replaceState(null, "", "/accept-invitation");
    const view = render(<AcceptInvitationPage />);
    expect(
      await screen.findByText(/Missing invitation token/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Accept invitation" }),
    ).not.toBeInTheDocument();
    view.unmount();
    window.history.replaceState(null, "", `/accept-invitation#token=${token}`);
    render(<AcceptInvitationPage />);
    fill("different teaching password 2026");
    fireEvent.click(screen.getByRole("button", { name: "Accept invitation" }));
    expect(
      await screen.findByText("Passwords do not match."),
    ).toBeInTheDocument();
    expect(acceptInvitation).not.toHaveBeenCalled();
  });
  it("allows retry after a transport error without losing the captured link", async () => {
    vi.mocked(acceptInvitation)
      .mockRejectedValueOnce(new Error("Network unavailable"))
      .mockResolvedValueOnce({
        user: {
          id: "instructor",
          email: "teacher@example.test",
          status: "active",
          createdAt: "2026-10-10",
          updatedAt: "2026-10-10",
        },
        mustChangePassword: true,
      });
    render(<AcceptInvitationPage />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Accept invitation" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Failed to accept invitation/,
    );
    fireEvent.click(screen.getByRole("button", { name: "Accept invitation" }));
    expect(await screen.findByText(/Invitation accepted!/)).toBeInTheDocument();
    expect(acceptInvitation).toHaveBeenLastCalledWith({ token, password });
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import Page from "./page";
import { requestPasswordSetup } from "@/lib/api/auth";
vi.mock("@/lib/api/auth", () => ({ requestPasswordSetup: vi.fn() }));
beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);
describe("learner password setup recovery", () => {
  it("requests setup without claiming an account or delivery was confirmed", async () => {
    render(<Page />);
    fireEvent.change(screen.getByLabelText(/Email address/), {
      target: { value: "learner@example.test" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Request setup link" }));
    await waitFor(() =>
      expect(requestPasswordSetup).toHaveBeenCalledWith("learner@example.test"),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Request received",
    );
    expect(
      screen.getByText(/If this email belongs to an eligible account/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Already have a password/ }),
    ).toHaveAttribute("href", "/login?redirect=%2Flearn");
  });
  it("allows retry after failure", async () => {
    vi.mocked(requestPasswordSetup).mockRejectedValueOnce(
      new Error("Unavailable"),
    );
    render(<Page />);
    fireEvent.change(screen.getByLabelText(/Email address/), {
      target: { value: "learner@example.test" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Request setup link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /couldn’t request/,
    );
    fireEvent.click(screen.getByRole("button", { name: "Request setup link" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Request received",
    );
    expect(requestPasswordSetup).toHaveBeenCalledTimes(2);
  });
});

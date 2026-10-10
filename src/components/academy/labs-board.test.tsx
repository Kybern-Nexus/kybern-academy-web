import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LabsBoard } from "./labs-board";
import * as auth from "@/hooks/use-auth";
import * as api from "@/lib/api/academy";
vi.mock("@/components/academy/approved-public-heroes", () => ({
  ApprovedLabsHero: () => <h1>Break-It Labs</h1>,
}));
function mount(courseView = false) {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <LabsBoard courseView={courseView} />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(api, "listPublicLabs").mockResolvedValue({
    data: [],
    meta: { total: 0, limit: 12, offset: 0 },
  });
  vi.spyOn(auth, "useAuth").mockReturnValue({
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
});
describe("Shared Labs board", () => {
  it("allows anonymous public reading and offers sign-in for submissions", async () => {
    const enrollments = vi.spyOn(api, "listMyEnrollments");
    mount();
    expect(
      await screen.findByText("No public labs published yet"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Sign in to submit a fix" }),
    ).toHaveAttribute("href", "/login?redirect=%2Flabs%3Fview%3Dcourse");
    expect(enrollments).not.toHaveBeenCalled();
  });
  it("does not fetch private course content when an anonymous visitor follows a course view link", async () => {
    const enrollments = vi.spyOn(api, "listMyEnrollments");
    const labs = vi.spyOn(api, "listCourseLabs");
    mount(true);
    expect(
      await screen.findByRole("heading", { name: "Sign in to submit a fix" }),
    ).toBeInTheDocument();
    expect(enrollments).not.toHaveBeenCalled();
    expect(labs).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "Submit fix for review" }),
    ).not.toBeInTheDocument();
  });
});

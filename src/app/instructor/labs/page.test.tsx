import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Page from "./page";
import * as api from "@/lib/api/academy";
import { KybernApiError } from "@/lib/errors";
vi.mock("@/components/instructor/course-selection", () => ({
  useTeachingCourse: () => ({
    courseId: "course",
    course: { name: "Systems" },
    cohorts: { isPending: false },
    courses: { isPending: false },
  }),
  CourseSelection: () => null,
}));
const timestamp = "2026-10-01T09:00:00Z";
const lab: api.BreakItLab = {
  id: "lab",
  courseId: "course",
  title: "Recovery lab",
  scenario: "Recover a service",
  brokenArtifact: "broken",
  officialSolution: "restart",
  opensAt: timestamp,
  closesAt: "2026-10-20T09:00:00Z",
  status: "published",
  phase: "open",
  createdByUserId: "instructor",
  createdAt: timestamp,
  updatedAt: timestamp,
};
const submission: api.LabSubmissionRosterEntry = {
  id: "submission",
  labId: "lab",
  enrollmentId: "enrollment",
  userId: "learner",
  student: { firstName: "Test", lastName: "Learner" },
  status: "pending",
  currentRevisionId: "latest-revision",
  currentReviewId: "existing-review",
  revisionCount: 2,
  submittedAt: timestamp,
  updatedAt: timestamp,
  revisions: [
    {
      id: "latest-revision",
      revisionNumber: 2,
      proposedFix: "Restart service with verified configuration",
      submittedAt: timestamp,
    },
  ],
  reviews: [],
};
const meta = { total: 1, limit: 100, offset: 0 };
function mount() {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <Page />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(api, "listCourseLabs").mockResolvedValue({ data: [lab], meta });
  vi.spyOn(api, "listLabSubmissions").mockResolvedValue({
    data: [submission],
    meta,
  });
});
describe("Instructor Labs", () => {
  it("shows permission denial without substituting an empty catalogue or fabricated metrics", async () => {
    vi.spyOn(api, "listCourseLabs").mockRejectedValue(
      new KybernApiError({ status: 403, code: "FORBIDDEN", message: "Denied" }),
    );
    mount();
    await screen.findByText("Teaching access required");
    expect(screen.getByRole("button", { name: "Create a lab" })).toBeDisabled();
    expect(
      screen.queryByText("No labs match this selection."),
    ).not.toBeInTheDocument();
  });
  it("reviews the current revision and preserves the expected current review for corrections", async () => {
    const review = vi.spyOn(api, "reviewLabSubmission").mockResolvedValue({
      data: {
        submission,
        review: {
          id: "review",
          revisionId: "latest-revision",
          decision: "accepted",
          feedback: "Verified",
          reviewedAt: timestamp,
        },
      },
    });
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Manage ↗" }));
    fireEvent.click(await screen.findByRole("button", { name: "Review fix" }));
    expect(
      await screen.findByText("Restart service with verified configuration"),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Feedback"), {
      target: { value: "Verified" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Accept fix" }));
    await waitFor(() =>
      expect(review).toHaveBeenCalledWith("submission", {
        expectedRevisionId: "latest-revision",
        expectedCurrentReviewId: "existing-review",
        decision: "accepted",
        feedback: "Verified",
      }),
    );
    await screen.findByText("Review saved.");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CurriculumPage from "./page";
import * as api from "@/lib/api/academy";
vi.mock("@/providers/auth-provider", () => ({
  useAuth: () => ({ user: { id: "instructor" } }),
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/components/instructor/course-selection", () => ({
  useTeachingCourse: () => ({
    courseId: "course",
    course: { name: "Systems", publishedCurriculumVersionId: "version" },
    cohorts: { isPending: false },
    courses: { isPending: false },
  }),
  CourseSelection: () => null,
  TeachingCourseError: () => null,
}));
const content: api.CurriculumContent = {
  version: {
    id: "version",
    courseId: "course",
    versionNumber: 3,
    createdByUserId: "instructor",
    status: "changes_requested",
    createdAt: "2026-10-01T09:00:00Z",
    updatedAt: "2026-10-02T09:00:00Z",
  },
  weeks: [
    {
      id: "week",
      position: 1,
      title: "Recovery",
      summary: "Learn recovery",
      materials: [],
      createdAt: "2026-10-01T09:00:00Z",
      updatedAt: "2026-10-02T09:00:00Z",
    },
  ],
};
function mount() {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <CurriculumPage />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(api, "listCourseCurricula").mockResolvedValue({
    data: [content.version],
    meta: { total: 1, limit: 20, offset: 0 },
  });
  vi.spyOn(api, "getCurriculumContent").mockResolvedValue({ data: content });
});
describe("Curriculum studio", () => {
  it("loads real content and uses each server-returned version timestamp when saving", async () => {
    const save = vi.spyOn(api, "replaceCurriculumContent").mockResolvedValue({
      data: {
        ...content,
        version: { ...content.version, updatedAt: "2026-10-03T09:00:00Z" },
      },
    });
    mount();
    const title = await screen.findByLabelText("Week title");
    expect(title).toHaveValue("Recovery");
    fireEvent.change(title, { target: { value: "Recovery drills" } });
    expect(
      screen.getByRole("button", { name: "Submit for review" }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith("version", {
        expectedUpdatedAt: "2026-10-02T09:00:00Z",
        weeks: [
          {
            title: "Recovery drills",
            summary: "Learn recovery",
            materials: [],
          },
        ],
      }),
    );
    await screen.findByText("Curriculum draft saved.");
    fireEvent.change(screen.getByLabelText("Week title"), {
      target: { value: "Recovery drills updated" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() =>
      expect(save).toHaveBeenLastCalledWith(
        "version",
        expect.objectContaining({ expectedUpdatedAt: "2026-10-03T09:00:00Z" }),
      ),
    );
  });
  it("shows another instructor's draft read-only", async () => {
    vi.spyOn(api, "getCurriculumContent").mockResolvedValue({
      data: {
        ...content,
        version: {
          ...content.version,
          status: "draft",
          createdByUserId: "other-instructor",
        },
      },
    });
    mount();
    expect(await screen.findByLabelText("Week title")).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: "Save draft" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Submit for review" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Read-only · Only this version’s creator can edit it."),
    ).toBeInTheDocument();
  });
  it("locks approved content instead of allowing edits or fake review-state changes", async () => {
    vi.spyOn(api, "getCurriculumContent").mockResolvedValue({
      data: { ...content, version: { ...content.version, status: "approved" } },
    });
    mount();
    expect(await screen.findByLabelText("Week title")).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Start a new version" }),
    ).toBeEnabled();
    expect(
      screen.queryByRole("button", { name: "Save draft" }),
    ).not.toBeInTheDocument();
  });
});

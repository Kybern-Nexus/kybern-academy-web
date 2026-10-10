import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AssignmentWorkspace } from "./assignment-workspace";
import * as api from "@/lib/api/academy";

vi.mock("./course-selection", () => ({
  useTeachingCourse: () => ({
    courseId: "course",
    course: {
      id: "course",
      name: "Systems",
      publishedCurriculumVersionId: "version",
    },
    cohorts: { isPending: false },
    courses: { isPending: false },
  }),
  CourseSelection: () => null,
  TeachingCourseError: () => null,
}));
const assignment: api.Assignment = {
  id: "assignment",
  courseId: "course",
  curriculumVersionId: "version",
  curriculumWeekId: "week",
  position: 1,
  title: "Recover a service",
  instructions: "Test failure recovery.",
  opensAt: "2026-10-01T09:00:00Z",
  dueAt: "2026-10-20T09:00:00Z",
  maximumScore: 50,
  passingScore: 35,
  repositoryRequired: true,
  filesAllowed: false,
  maximumFiles: 0,
  status: "open",
  canManage: true,
  createdAt: "2026-10-01T09:00:00Z",
  updatedAt: "2026-10-01T09:00:00Z",
};
const submission: api.AssignmentSubmissionRosterEntry = {
  id: "submission",
  assignmentId: "assignment",
  enrollmentId: "enrollment",
  userId: "learner",
  learner: { firstName: "Ada", lastName: "Test" },
  currentRevisionId: "revision",
  currentGradeId: null,
  revisionCount: 1,
  status: "pending",
  submittedAt: "2026-10-02T09:00:00Z",
  updatedAt: "2026-10-02T09:00:00Z",
  revisions: [
    {
      id: "revision",
      revisionNumber: 1,
      repositoryUrl: "https://example.test/repository",
      comment: "Tested restart recovery.",
      submittedAt: "2026-10-02T09:00:00Z",
      files: [],
    },
  ],
  grades: [],
};
function mount(grading = false) {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
          },
        })
      }
    >
      <AssignmentWorkspace grading={grading} />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(api, "listCourseAssignments").mockResolvedValue({
    data: [assignment],
    meta: { total: 1, limit: 100, offset: 0 },
  });
  vi.spyOn(api, "listAssignmentSubmissions").mockResolvedValue({
    data: [submission],
    meta: { total: 1, limit: 100, offset: 0 },
  });
  vi.spyOn(api, "getCurriculumContent").mockResolvedValue({
    data: {
      version: {
        id: "version",
        courseId: "course",
        versionNumber: 2,
        createdByUserId: "instructor",
        status: "approved",
        createdAt: "2026-10-01",
        updatedAt: "2026-10-01",
      },
      weeks: [],
    },
  });
});
describe("Instructor assignment workflow", () => {
  it("blocks past opening times and unsupported notes-only submissions before calling the API", async () => {
    vi.spyOn(api, "getCurriculumContent").mockResolvedValue({
      data: {
        version: {
          id: "version",
          courseId: "course",
          versionNumber: 1,
          createdByUserId: "instructor",
          status: "approved",
          createdAt: "2026-10-01",
          updatedAt: "2026-10-01",
        },
        weeks: [
          {
            id: "week",
            position: 1,
            title: "Containers",
            summary: "",
            materials: [],
            createdAt: "2026-10-01",
            updatedAt: "2026-10-01",
          },
        ],
      },
    });
    const create = vi.spyOn(api, "createAssignment");
    mount();
    await screen.findByText("Recover a service");
    await screen.findByRole("button", { name: /Create assignment/ });
    fireEvent.click(screen.getByRole("button", { name: /Create assignment/ }));
    fireEvent.change(screen.getByLabelText("Assignment title"), {
      target: { value: "Container reasoning" },
    });
    fireEvent.change(screen.getByLabelText(/Instructions/), {
      target: { value: "Explain namespace isolation." },
    });
    const future = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
    const due = new Date(Date.now() + 172800000).toISOString().slice(0, 16);
    fireEvent.change(screen.getByLabelText("Opens at"), {
      target: { value: future },
    });
    fireEvent.change(screen.getByLabelText("Due at"), {
      target: { value: due },
    });
    const save = screen.getByRole("button", {
      name: "Create assignment",
    });
    expect(save).toBeEnabled();
    fireEvent.click(screen.getByLabelText("Require a public repository URL"));
    expect(save).toBeDisabled();
    expect(screen.getByText(/Written notes alone/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Require a public repository URL"));
    fireEvent.change(screen.getByLabelText("Opens at"), {
      target: { value: "2020-01-01T09:00" },
    });
    expect(save).toBeDisabled();
    expect(
      screen.getByText(/Choose a future opening time/),
    ).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });
  it("requires an explicit valid score and feedback and publishes against the latest revision", async () => {
    const grade = vi.spyOn(api, "gradeAssignmentSubmission").mockResolvedValue({
      data: {
        submission: { ...submission, status: "passed" },
        grade: {
          id: "grade",
          revisionId: "revision",
          graderUserId: "instructor",
          score: 40,
          outcome: "passed",
          feedback: "Good recovery; document the timeout.",
          gradedAt: "2026-10-03",
        },
      },
    });
    mount(true);
    fireEvent.click(await screen.findByRole("button", { name: /Ada Test/ }));
    const score = screen.getByRole("spinbutton", { name: /Score/ });
    expect(score).toHaveValue(null);
    expect(
      screen.getByRole("button", { name: "Publish grade" }),
    ).toBeDisabled();
    fireEvent.change(score, { target: { value: "51" } });
    fireEvent.change(screen.getByLabelText(/Feedback for the learner/), {
      target: { value: "Good recovery; document the timeout." },
    });
    expect(
      screen.getByRole("button", { name: "Publish grade" }),
    ).toBeDisabled();
    fireEvent.change(score, { target: { value: "40" } });
    fireEvent.click(screen.getByRole("button", { name: "Publish grade" }));
    await waitFor(() =>
      expect(grade).toHaveBeenCalledWith("submission", {
        expectedRevisionId: "revision",
        expectedCurrentGradeId: undefined,
        score: 40,
        feedback: "Good recovery; document the timeout.",
      }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Grade published",
    );
  });
  it("does not label failed roster requests as zero submissions", async () => {
    vi.spyOn(api, "listAssignmentSubmissions").mockRejectedValue(
      new Error("unavailable"),
    );
    mount();
    expect(await screen.findByText("Roster unavailable")).toBeInTheDocument();
    expect(screen.queryByText("0 submissions")).not.toBeInTheDocument();
  });
});

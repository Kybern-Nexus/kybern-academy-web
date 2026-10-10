import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LearnerNotificationsPage from "./page";
import * as authHook from "@/hooks/use-auth";
import * as academyApi from "@/lib/api/academy";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

describe("LearnerNotificationsPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockNotifs: academyApi.AcademyNotification[] = [
    {
      id: "notif-1",
      sourceEventId: "ev-1",
      actorUserId: "inst-1",
      category: "coursework",
      kind: "assignment_graded",
      courseId: "course-123",
      subject: { type: "assignment", id: "assign-1" },
      createdAt: "2026-10-01T14:00:00Z",
      readAt: null,
      expiresAt: "2026-11-01T00:00:00Z",
    },
    {
      id: "notif-2",
      sourceEventId: "ev-2",
      actorUserId: "inst-1",
      category: "discussions",
      kind: "discussion_endorsement",
      courseId: "course-123",
      subject: { type: "discussion_thread", id: "thread-1" },
      createdAt: "2026-10-01T15:00:00Z",
      readAt: "2026-10-01T15:30:00Z",
      expiresAt: "2026-11-01T00:00:00Z",
    },
  ];

  it("renders notifications stream with titles and mark read button", async () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "student@example.test",
        status: "active",
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      },
      sessionId: "s1",
      isLoading: false,
      isAuthenticated: true,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    vi.spyOn(academyApi, "listNotifications").mockResolvedValue({
      data: mockNotifs,
      meta: { limit: 50, offset: 0, total: 2 },
    } as unknown as academyApi.NotificationListSuccess);

    renderWithClient(<LearnerNotificationsPage />);

    expect(
      await screen.findByRole("heading", { name: "Notifications" }),
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Assignment Graded & Reviewed"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Instructor Endorsed Your Response"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Mark Read" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mark All as Read" }),
    ).toBeInTheDocument();
  });

  it("calls markNotificationRead when clicking Mark Read on an unread notification", async () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "student@example.test",
        status: "active",
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      },
      sessionId: "s1",
      isLoading: false,
      isAuthenticated: true,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    vi.spyOn(academyApi, "listNotifications").mockResolvedValue({
      data: mockNotifs,
      meta: { limit: 50, offset: 0, total: 2 },
    } as unknown as academyApi.NotificationListSuccess);

    const markReadMock = vi
      .spyOn(academyApi, "markNotificationRead")
      .mockResolvedValue({
        data: {
          ...mockNotifs[0],
          readAt: "2026-10-01T16:00:00Z",
        },
      } as unknown as academyApi.NotificationSuccess);

    renderWithClient(<LearnerNotificationsPage />);

    const markReadBtn = await screen.findByRole("button", {
      name: "Mark Read",
    });
    fireEvent.click(markReadBtn);

    await waitFor(() => {
      expect(markReadMock).toHaveBeenCalledWith("notif-1");
    });
  });

  it("calls markAllNotificationsRead when clicking Mark All as Read", async () => {
    vi.spyOn(authHook, "useAuth").mockReturnValue({
      user: {
        id: "u1",
        email: "student@example.test",
        status: "active",
        createdAt: "2026-01-01",
        updatedAt: "2026-01-01",
      },
      sessionId: "s1",
      isLoading: false,
      isAuthenticated: true,
      sessionError: null,
      mustChangePassword: false,
      changeFirstLoginPassword: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      refetchUser: vi.fn(),
    });

    vi.spyOn(academyApi, "listNotifications").mockResolvedValue({
      data: mockNotifs,
      meta: { limit: 50, offset: 0, total: 2 },
    } as unknown as academyApi.NotificationListSuccess);

    const markAllMock = vi
      .spyOn(academyApi, "markAllNotificationsRead")
      .mockResolvedValue({
        data: { changedCount: 1 },
      } as unknown as academyApi.NotificationReadAllSuccess);

    renderWithClient(<LearnerNotificationsPage />);

    const markAllBtn = await screen.findByRole("button", {
      name: "Mark All as Read",
    });
    await waitFor(() => expect(markAllBtn).toBeEnabled());
    fireEvent.click(markAllBtn);

    await waitFor(() => {
      expect(markAllMock).toHaveBeenCalled();
    });
  });
});

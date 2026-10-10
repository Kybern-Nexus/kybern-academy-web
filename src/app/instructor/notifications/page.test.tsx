import { beforeEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Page from "./page";
import * as api from "@/lib/api/academy";
const initial = {
  courseUpdates: { inApp: true, email: false },
  coursework: { inApp: true, email: false },
  discussions: { inApp: true, email: false },
  version: 4,
  updatedAt: "2026-10-01T09:00:00Z",
};
beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(api, "listNotifications").mockResolvedValue({
    data: [],
    meta: { total: 0, limit: 50, offset: 0 },
  });
  vi.spyOn(api, "getNotificationUnreadCount").mockResolvedValue({
    data: { count: 0 },
  });
  vi.spyOn(api, "getNotificationPreferences").mockResolvedValue({
    data: initial,
  });
});
it("saves preferences against their current version and retains edits after a conflict", async () => {
  const save = vi
    .spyOn(api, "replaceNotificationPreferences")
    .mockRejectedValue(new Error("Preferences changed. Reload before saving."));
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <Page />
    </QueryClientProvider>,
  );
  const email = await screen.findByRole("checkbox", {
    name: "Coursework email notifications",
  });
  fireEvent.click(email);
  fireEvent.click(screen.getByRole("button", { name: "Save preferences" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith({
      expectedVersion: 4,
      courseUpdates: initial.courseUpdates,
      coursework: { inApp: true, email: true },
      discussions: initial.discussions,
    }),
  );
  await screen.findByRole("alert");
  expect(email).toBeChecked();
  expect(
    screen.getByRole("button", { name: "Save preferences" }),
  ).toBeEnabled();
});

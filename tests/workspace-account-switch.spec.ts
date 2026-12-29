import { expect, test } from "@playwright/test";

test("the instructor gets a teaching link and can sign out from a fresh tab", async ({
  page,
}) => {
  let session = true;
  let recovered = false;
  const token = "synthetic-workspace-csrf";
  await page.route("**/v1/auth/me", async (route) => {
    await route.fulfill(
      session
        ? {
            json: {
              data: {
                user: {
                  id: "synthetic-instructor",
                  email: "instructor@example.test",
                  status: "active",
                },
                sessionId: "synthetic-session",
                mustChangePassword: false,
              },
            },
          }
        : {
            status: 401,
            json: {
              error: { code: "AUTHENTICATION_REQUIRED", message: "Sign in" },
            },
          },
    );
  });
  await page.route("**/v1/auth/workspaces", (route) =>
    route.fulfill({
      json: { data: { learner: false, instructor: true, admin: false } },
    }),
  );
  await page.route("**/v1/auth/csrf", async (route) => {
    recovered = true;
    await route.fulfill({ json: { data: { csrfToken: token } } });
  });
  await page.route("**/v1/auth/logout", async (route) => {
    if (route.request().headers()["x-csrf-token"] !== token) {
      await route.fulfill({
        status: 403,
        json: { error: { code: "CSRF_VALIDATION_FAILED", message: "Denied" } },
      });
      return;
    }
    session = false;
    await route.fulfill({ status: 204 });
  });
  await page.goto("/");
  const teaching = page
    .getByRole("link", { name: "Instructor workspace", exact: true })
    .first();
  await expect(teaching).toHaveAttribute("href", "/instructor");
  await expect(
    page.getByRole("link", { name: "Learner workspace", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Sign out", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("link", { name: "Sign in", exact: true }).first(),
  ).toBeVisible();
  expect(recovered).toBe(true);
  expect(session).toBe(false);
});

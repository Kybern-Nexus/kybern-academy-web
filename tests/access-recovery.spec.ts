import { test, expect, type Page } from "@playwright/test";

// Browser-only synthetic responses. These checks never mutate real accounts.
async function mockAPI(
  page: Page,
  origin: string,
  options: {
    unavailable?: () => boolean;
    denied?: boolean;
    passwordRequired?: boolean;
  } = {},
) {
  await page.route("**/v1/**", async (route) => {
    const request = route.request();
    const headers = {
      "access-control-allow-origin": origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers":
        "X-Request-ID, Content-Type, X-CSRF-Token",
      "access-control-allow-methods": "GET, POST, PUT, DELETE, OPTIONS",
    };
    if (request.method() === "OPTIONS")
      return route.fulfill({ status: 204, headers });
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/auth/me"))
      return route.fulfill({
        status: options.unavailable?.() ? 503 : 200,
        headers,
        json: options.unavailable?.()
          ? { error: { code: "IDENTITY_UNAVAILABLE", message: "Unavailable" } }
          : {
              data: {
                user: {
                  id: "c1000000-0000-4000-8000-000000000001",
                  email: "synthetic@example.test",
                  status: "active",
                  createdAt: "2026-10-10T10:00:00Z",
                  updatedAt: "2026-10-10T10:00:00Z",
                },
                mustChangePassword: options.passwordRequired ?? false,
                sessionId: "c1000000-0000-4000-8000-000000000002",
              },
            },
      });
    if (path.endsWith("/auth/profile"))
      return route.fulfill({
        status: 200,
        headers,
        json: {
          data: {
            firstName: "Synthetic",
            lastName: "Learner",
            displayName: "Synthetic learner",
            version: 1,
            updatedAt: "2026-10-10T10:00:00Z",
          },
        },
      });
    if (path.endsWith("/unread-count"))
      return route.fulfill({
        status: 200,
        headers,
        json: { data: { count: 0 } },
      });
    if (options.denied || path.includes("/admin/"))
      return route.fulfill({
        status: 403,
        headers,
        json: { error: { code: "ACADEMY_FORBIDDEN", message: "Denied" } },
      });
    if (path.endsWith("/enrollments/me"))
      return route.fulfill({
        status: 200,
        headers,
        json: { data: { enrollments: [] } },
      });
    return route.fulfill({
      status: 200,
      headers,
      json: { data: [], meta: { total: 0, limit: 20, offset: 0 } },
    });
  });
}

for (const width of [320, 768, 1440]) {
  test(`learner progress cold load fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await mockAPI(page, "http://localhost:3000");
    await page.goto("/learn/progress");
    await expect(page.getByText("No course enrollments yet")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width < 1024) {
      const opener = page.getByRole("button", { name: "Open navigation" });
      await expect(page.locator("#learner-navigation")).toHaveAttribute(
        "inert",
        "",
      );
      await opener.click();
      await expect(
        page.getByRole("dialog", { name: "Learner navigation" }),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
      await expect(page.locator("#learner-navigation")).toHaveAttribute(
        "inert",
        "",
      );
    }
  });
}
test("session failure stays on the protected page and can recover", async ({
  page,
}) => {
  let unavailable = true;
  await mockAPI(page, "http://localhost:3000", {
    unavailable: () => unavailable,
  });
  await page.goto("/learn/progress");
  await expect(page.getByText("We couldn’t check your session")).toBeVisible();
  await expect(page).toHaveURL(/\/learn\/progress$/);
  unavailable = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("No course enrollments yet")).toBeVisible();
});
test("instructor mobile access failure is visible and navigation stays usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await mockAPI(page, "http://localhost:3000", { denied: true });
  await page.goto("/instructor");
  await expect(page.getByText("Access unavailable")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("dialog", { name: "Instructor navigation" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
});
test("admin mobile navigation and denied workforce access", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await mockAPI(page, "http://localhost:3001", { denied: true });
  await page.goto("http://localhost:3001/workforce");
  await expect(
    page.getByText(
      "Your account doesn’t have permission to view workforce records.",
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("dialog", { name: "Admin sidebar" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close navigation" }).click();
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
});

for (const route of [
  "/academy",
  "/academy/courses",
  "/academy/curricula",
  "/academy/delivery",
  "/academy/alumni",
  "/academy/instructors",
  "/academy/conduct",
  "/reports",
  "/content/profile",
  "/content/projects",
  "/content/blog",
  "/content/moderation",
  "/consulting",
  "/notifications",
]) {
  test(`admin denied request is explicit in ${route}`, async ({ page }) => {
    const renderErrors: boolean[] = [];
    page.on("pageerror", () => renderErrors.push(true));
    await mockAPI(page, "http://localhost:3001", { denied: true });
    await page.goto(`http://localhost:3001${route}`);
    await expect(page.getByRole("alert").first()).toContainText(
      /permission|access|sign in/i,
    );
    expect(renderErrors).toHaveLength(0);
  });
}

for (const app of ["academy", "admin"] as const) {
  test(`${app} restores first-login gate without browser storage`, async ({
    page,
  }) => {
    const origin =
      app === "academy" ? "http://localhost:3000" : "http://localhost:3001";
    let productRequests = 0;
    page.on("request", (request) => {
      if (/\/v1\/(admin|workforce|academy\/enrollments)/.test(request.url()))
        productRequests++;
    });
    await mockAPI(page, origin, { passwordRequired: true });
    await page.goto(
      `${origin}${app === "academy" ? "/learn/progress" : "/workforce"}`,
    );
    await expect(page).toHaveURL(/first-login-password/);
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
    expect(productRequests).toBe(0);
  });
}

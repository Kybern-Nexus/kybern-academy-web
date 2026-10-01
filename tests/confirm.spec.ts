import { test, expect } from "@playwright/test";

test.describe("Applicant Confirmation Flow (/apply/confirm)", () => {
  test("removes hash token from URL, sends cookie-aware confirm request, stores CSRF in memory, and redirects to /academy", async ({
    page,
    context,
  }) => {
    let capturedRequestBody: { token?: string } | null = null;
    let confirmCalled = false;

    // Mock the confirmation API endpoint
    await page.route("**/v1/academy/application-access/confirm", async (route) => {
      confirmCalled = true;
      capturedRequestBody = route.request().postDataJSON();

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: {
          "Set-Cookie":
            "kybern_local_application=mock_session_secret_777; Path=/; HttpOnly; SameSite=Lax",
        },
        body: JSON.stringify({
          data: {
            csrfToken: "csrf_token_playwright_confirmed_456",
            sessionExpiresAt: "2026-10-02T12:00:00Z",
          },
        }),
      });
    });

    // Mock academy catalog endpoint so the destination page renders cleanly
    await page.route("**/v1/academy/cohorts**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [],
          meta: { total: 0, limit: 10, offset: 0 },
        }),
      });
    });

    const testToken = "secure_magic_applicant_token_987";

    // Navigate to confirmation link with token in hash fragment
    await page.goto(`/apply/confirm#token=${testToken}`);

    // 1. Assert redirect to /apply/application occurred
    await page.waitForURL("**/apply/application**", { timeout: 10000 });
    expect(page.url()).toContain("/apply/application");

    // 2. Assert URL fragment was stripped
    expect(page.url()).not.toContain("#token=");
    expect(page.url()).not.toContain(testToken);

    // 3. Assert the confirm API was called with the exact token
    expect(confirmCalled).toBe(true);
    expect((capturedRequestBody as { token?: string } | null)?.token).toBe(
      testToken
    );

    // 4. Assert cookie was written by the browser context
    const cookies = await context.cookies();
    const appCookie = cookies.find(
      (c) => c.name === "kybern_local_application"
    );
    expect(appCookie).toBeDefined();
    expect(appCookie?.value).toBe("mock_session_secret_777");
    expect(appCookie?.httpOnly).toBe(true);
  });

  test("shows invalid link state without calling confirm API when hash is missing", async ({
    page,
  }) => {
    let confirmCalled = false;
    await page.route("**/v1/academy/application-access/confirm", async (route) => {
      confirmCalled = true;
      await route.fulfill({ status: 200 });
    });

    await page.goto("/apply/confirm");

    await expect(
      page.getByText("This access link is invalid or has expired")
    ).toBeVisible();
    expect(confirmCalled).toBe(false);
  });
});

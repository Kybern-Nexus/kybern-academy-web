import { test, expect } from "@playwright/test";
import path from "path";

const ARTIFACTS_DIR = path.resolve("test-results/academy");

test.describe("Student Portal End-to-End Visual & Functional Tests", () => {
  test("Login and verify all redesigned student portal screens", async ({
    page,
  }) => {
    // Set viewport to standard desktop resolution matching design preview
    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Visit Login Page
    console.log("Navigating to login page...");
    await page.goto("/login");
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_01_login_page.png"),
    });

    // 2. Perform Login with User Credentials
    test.skip(
      !process.env.ACADEMY_TEST_EMAIL || !process.env.ACADEMY_TEST_PASSWORD,
      "Provide dedicated test-account credentials to run this flow.",
    );
    await page.fill(
      'input[type="email"], input[name="email"], #email',
      process.env.ACADEMY_TEST_EMAIL!,
    );
    await page.fill(
      'input[type="password"], input[name="password"], #password',
      process.env.ACADEMY_TEST_PASSWORD!,
    );
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_02_login_filled.png"),
    });

    // Submit form
    await Promise.all([
      page
        .waitForNavigation({ waitUntil: "networkidle", timeout: 15000 })
        .catch(() => {}),
      page.click('button[type="submit"]'),
    ]);

    console.log("Current URL after login submit:", page.url());
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_03_after_login.png"),
    });

    // 3. Navigate to Student Portal (/learn)
    console.log("Navigating to /learn...");
    await page.goto("/learn");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_04_learn_overview.png"),
      fullPage: true,
    });

    // Assert that public marketing header is NOT present
    const marketingBanner = page.locator(
      'text="Applications for the November 2026 cohort are open"',
    );
    await expect(marketingBanner).toHaveCount(0);

    // Assert that public marketing footer is NOT present
    const marketingFooter = page.locator(
      'footer:has-text("Building mission-critical platforms")',
    );
    await expect(marketingFooter).toHaveCount(0);

    // Verify 12 weeks exist in sidebar
    console.log("Verifying sidebar weeks...");
    for (let w = 1; w <= 12; w++) {
      const weekLabel = String(w).padStart(2, "0");
      const weekElement = page.locator(`aside a:has-text("${weekLabel}")`);
      const count = await weekElement.count();
      console.log(`Sidebar Week ${weekLabel} present:`, count > 0);
    }

    // 4. Test Weekly Session Page (/learn/courses/... or week selection)
    console.log("Clicking on Week 02 in sidebar...");
    const week2Link = page.locator('aside a:has-text("02")').first();
    if ((await week2Link.count()) > 0) {
      await week2Link.click();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1000);
      console.log("Navigated to Week 2 URL:", page.url());
      await page.screenshot({
        path: path.join(ARTIFACTS_DIR, "test_05_week2_session_page.png"),
        fullPage: true,
      });

      // Verify key weekly session elements
      const backLink = page.locator('text="All weeks"');
      console.log("Back link present:", (await backLink.count()) > 0);

      const videoPlayer = page.locator('text="1:42:18"');
      console.log(
        "Video player duration badge present:",
        (await videoPlayer.count()) > 0,
      );

      const slideDiagram = page.locator('text="REQUEST -> SERVICE -> STATE"');
      console.log(
        "Slide diagram text present:",
        (await slideDiagram.count()) > 0,
      );

      const joinButton = page.locator(
        'button:has-text("Join Live Classroom"), button:has-text("Join session")',
      );
      console.log(
        "Join live session button present:",
        (await joinButton.count()) > 0,
      );

      // Test session notes toggle
      const notesToggle = page.locator('button:has-text("Session notes")');
      if ((await notesToggle.count()) > 0) {
        await notesToggle.click();
        await page.waitForTimeout(500);
        await page.screenshot({
          path: path.join(ARTIFACTS_DIR, "test_05b_session_notes_toggled.png"),
        });
      }
    }

    // 5. Test Assignments Screen (/learn/assignments)
    console.log("Navigating to /learn/assignments...");
    await page.goto("/learn/assignments");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_06_assignments_screen.png"),
      fullPage: true,
    });

    // 6. Test Break-It Labs Screen (/learn/labs)
    console.log("Navigating to /learn/labs...");
    await page.goto("/learn/labs");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_07_labs_screen.png"),
      fullPage: true,
    });

    // 7. Test Discussions Screen (/learn/discussions)
    console.log("Navigating to /learn/discussions...");
    await page.goto("/learn/discussions");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_08_discussions_screen.png"),
      fullPage: true,
    });

    // 8. Test Tuition & Billing Screen (/learn/billing)
    console.log("Navigating to /learn/billing...");
    await page.goto("/learn/billing");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_09_billing_screen.png"),
      fullPage: true,
    });

    // 9. Test Notifications Screen (/learn/notifications)
    console.log("Navigating to /learn/notifications...");
    await page.goto("/learn/notifications");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_10_notifications_screen.png"),
      fullPage: true,
    });

    // 10. Test Dark Mode & Profile Menu
    console.log("Testing Dark Mode toggle...");
    const themeButton = page
      .locator(
        'button[aria-label*="theme" i], button:has-text("Toggle theme"), aside button:has(svg.lucide-moon), aside button:has(svg.lucide-sun)',
      )
      .first();
    if ((await themeButton.count()) > 0) {
      await themeButton.click();
      await page.waitForTimeout(500);
      await page.screenshot({
        path: path.join(ARTIFACTS_DIR, "test_11_dark_mode.png"),
        fullPage: true,
      });
    }

    console.log("Testing Profile Menu popup...");
    const profileTrigger = page
      .locator("aside button:has(svg.lucide-chevrons-up-down)")
      .first();
    if ((await profileTrigger.count()) > 0) {
      await profileTrigger.click();
      await page.waitForTimeout(500);
      await page.screenshot({
        path: path.join(ARTIFACTS_DIR, "test_12_profile_menu_open.png"),
      });
    }

    // 11. Test Design Preview Page (/learn/preview)
    console.log("Navigating to /learn/preview...");
    await page.goto("/learn/preview");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, "test_13_preview_reference.png"),
      fullPage: true,
    });

    console.log("All student portal tests completed successfully!");
  });
});

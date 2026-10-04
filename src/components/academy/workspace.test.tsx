import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryState, NoEnrollments } from "./workspace";
import { KybernApiError } from "@/lib/errors";

describe("workspace components", () => {
  describe("QueryState", () => {
    it("renders loading state when pending", () => {
      render(
        <QueryState pending={true}>
          <div>Content</div>
        </QueryState>,
      );
      expect(screen.queryByText("Content")).not.toBeInTheDocument();
    });

    it("renders Session expired state when error is 401", () => {
      const authError = new KybernApiError({
        status: 401,
        code: "AUTHENTICATION_REQUIRED",
        message: "Authentication is required.",
      });

      render(
        <QueryState pending={false} error={authError}>
          <div>Content</div>
        </QueryState>,
      );

      expect(screen.getByText("Session expired")).toBeInTheDocument();
      expect(
        screen.getByText(
          /Your session has expired. Please sign in again to access your learning portal./i,
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Sign In Again/i })).toBeInTheDocument();
      expect(screen.queryByText("Content")).not.toBeInTheDocument();
    });

    it("renders Access unavailable when error is 403", () => {
      const forbiddenError = new KybernApiError({
        status: 403,
        code: "FORBIDDEN",
        message: "Access forbidden.",
      });

      render(
        <QueryState pending={false} error={forbiddenError}>
          <div>Content</div>
        </QueryState>,
      );

      expect(screen.getByText("Access unavailable")).toBeInTheDocument();
      expect(screen.queryByText("Content")).not.toBeInTheDocument();
    });

    it("renders children when not pending and no error", () => {
      render(
        <QueryState pending={false}>
          <div>Loaded Content</div>
        </QueryState>,
      );

      expect(screen.getByText("Loaded Content")).toBeInTheDocument();
    });
  });

  describe("NoEnrollments", () => {
    it("renders empty state with link to explore cohorts", () => {
      render(<NoEnrollments />);
      expect(screen.getByText("No course enrollments yet")).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /Explore Open Cohorts/i }),
      ).toBeInTheDocument();
    });
  });
});

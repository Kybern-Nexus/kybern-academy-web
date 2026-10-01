import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ApplicationStepper, type StepItem } from "./application-stepper";

const TEST_STEPS: StepItem[] = [
  { id: 1, name: "Personal Info", description: "Identity" },
  { id: 2, name: "Engineering Background", description: "Experience" },
  { id: 3, name: "Goals & Plan", description: "Tuition" },
];

describe("ApplicationStepper", () => {
  it("renders all steps with current step active", () => {
    const handleStepClick = vi.fn();
    render(
      <ApplicationStepper
        steps={TEST_STEPS}
        currentStep={2}
        onStepClick={handleStepClick}
      />
    );

    expect(screen.getByText("Personal Info")).toBeInTheDocument();
    expect(screen.getByText("Engineering Background")).toBeInTheDocument();
    expect(screen.getByText("Goals & Plan")).toBeInTheDocument();

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(3);

    // Step 1 is complete (currentStep = 2), step 2 is current, step 3 is upcoming
    expect(buttons[0]).not.toBeDisabled();
    expect(buttons[1]).toBeDisabled();
    expect(buttons[2]).toBeDisabled();
  });

  it("calls onStepClick only when clicking completed steps", () => {
    const handleStepClick = vi.fn();
    render(
      <ApplicationStepper
        steps={TEST_STEPS}
        currentStep={3}
        onStepClick={handleStepClick}
      />
    );

    const buttons = screen.getAllByRole("button");

    // Click step 1 (completed)
    fireEvent.click(buttons[0]);
    expect(handleStepClick).toHaveBeenCalledWith(1);

    // Click step 2 (completed)
    fireEvent.click(buttons[1]);
    expect(handleStepClick).toHaveBeenCalledWith(2);

    // Click step 3 (current)
    fireEvent.click(buttons[2]);
    expect(handleStepClick).toHaveBeenCalledTimes(2);
  });
});

"use client";

import * as React from "react";
import { Check } from "lucide-react";

export interface StepItem {
  id: number;
  name: string;
  description: string;
}

interface ApplicationStepperProps {
  steps: StepItem[];
  currentStep: number;
  onStepClick?: (stepId: number) => void;
}

export function ApplicationStepper({
  steps,
  currentStep,
  onStepClick,
}: ApplicationStepperProps) {
  return (
    <nav aria-label="Application Progress" className="w-full">
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {steps.map((step) => {
          const isComplete = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isClickable = onStepClick && isComplete;

          return (
            <li key={step.name} className="relative">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(step.id)}
                className={`w-full text-left rounded-card border p-3.5 sm:p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action-gold ${
                  isCurrent
                    ? "border-action-gold bg-action-gold/5 shadow-xs"
                    : isComplete
                    ? "border-status-success/30 bg-status-success/5 hover:border-status-success/50 cursor-pointer"
                    : "border-border-default bg-surface-raised opacity-70 cursor-not-allowed"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      isComplete
                        ? "bg-status-success text-surface-base"
                        : isCurrent
                        ? "bg-action-gold text-surface-base"
                        : "bg-surface-overlay text-text-muted border border-border-default"
                    }`}
                    aria-hidden="true"
                  >
                    {isComplete ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <span>{step.id}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold uppercase tracking-wider ${
                        isCurrent
                          ? "text-action-gold"
                          : isComplete
                          ? "text-status-success"
                          : "text-text-muted"
                      }`}
                    >
                      Step {step.id}
                    </p>
                    <p className="text-sm font-bold text-text-primary truncate">
                      {step.name}
                    </p>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

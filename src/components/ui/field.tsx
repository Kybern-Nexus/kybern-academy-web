import * as React from "react";
import { cn } from "@/lib/utils";

export interface FieldContextValue {
  id: string;
  errorId: string;
  hintId: string;
  hasError: boolean;
  required?: boolean;
}

const FieldContext = React.createContext<FieldContextValue | undefined>(undefined);

export function useField() {
  return React.useContext(FieldContext);
}

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  id?: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ id: customId, error, hint, required, className, children, ...props }, ref) => {
    const generatedId = React.useId();
    const id = customId || generatedId;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const hasError = Boolean(error);

    return (
      <FieldContext.Provider
        value={{ id, errorId, hintId, hasError, required }}
      >
        <div ref={ref} className={cn("space-y-1.5", className)} {...props}>
          {children}
          {hint && !error && (
            <p id={hintId} className="text-xs text-text-muted">
              {hint}
            </p>
          )}
          {error && (
            <p id={errorId} role="alert" className="text-xs font-medium text-status-danger">
              {error}
            </p>
          )}
        </div>
      </FieldContext.Provider>
    );
  }
);
Field.displayName = "Field";

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, ...props }, ref) => {
    const field = useField();
    return (
      <label
        ref={ref}
        htmlFor={field?.id}
        className={cn(
          "block text-xs font-medium text-text-primary tracking-wide",
          className
        )}
        {...props}
      >
        {children}
        {field?.required && (
          <span className="ml-0.5 text-status-danger" aria-hidden="true">
            *
          </span>
        )}
      </label>
    );
  }
);
Label.displayName = "Label";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error, ...props }, ref) => {
    const field = useField();
    const isError = error ?? field?.hasError;

    const describedBy = [
      field?.hintId ? field.hintId : null,
      isError && field?.errorId ? field.errorId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

    return (
      <input
        ref={ref}
        id={field?.id}
        type={type}
        aria-invalid={isError ? "true" : undefined}
        aria-describedby={describedBy}
        aria-required={field?.required ? "true" : undefined}
        className={cn(
          "flex h-10 w-full rounded-control border bg-surface-raised px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-50",
          isError
            ? "border-status-danger focus-visible:ring-status-danger"
            : "border-border-default hover:border-text-muted/40",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, rows = 4, ...props }, ref) => {
    const field = useField();
    const isError = error ?? field?.hasError;

    const describedBy =
      [
        field?.hintId ? field.hintId : null,
        isError && field?.errorId ? field.errorId : null,
      ]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <textarea
        ref={ref}
        id={field?.id}
        rows={rows}
        aria-invalid={isError ? "true" : undefined}
        aria-describedby={describedBy}
        aria-required={field?.required ? "true" : undefined}
        className={cn(
          "flex w-full rounded-control border bg-surface-raised px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-50",
          isError
            ? "border-status-danger focus-visible:ring-status-danger"
            : "border-border-default hover:border-text-muted/40",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => {
    const field = useField();
    const isError = error ?? field?.hasError;

    const describedBy =
      [
        field?.hintId ? field.hintId : null,
        isError && field?.errorId ? field.errorId : null,
      ]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <select
        ref={ref}
        id={field?.id}
        aria-invalid={isError ? "true" : undefined}
        aria-describedby={describedBy}
        aria-required={field?.required ? "true" : undefined}
        className={cn(
          "flex h-10 w-full rounded-control border bg-surface-raised px-3 py-2 text-sm text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-50 academy-select",
          isError
            ? "border-status-danger focus-visible:ring-status-danger"
            : "border-border-default hover:border-text-muted/40",
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = "Select";

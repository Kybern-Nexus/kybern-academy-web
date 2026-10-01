import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CheckCircle2, AlertCircle, Clock, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border select-none",
  {
    variants: {
      status: {
        success:
          "bg-status-success/10 text-status-success border-status-success/30",
        warning:
          "bg-status-warning/10 text-status-warning border-status-warning/30",
        danger:
          "bg-status-danger/10 text-status-danger border-status-danger/30",
        neutral:
          "bg-surface-subtle text-text-secondary border-border-default",
        brand:
          "bg-action-primary/10 text-action-primary border-action-primary/30",
      },
      size: {
        sm: "text-[11px] px-2 py-0.5",
        md: "text-xs px-2.5 py-1",
      },
    },
    defaultVariants: {
      status: "neutral",
      size: "md",
    },
  }
);

export interface StatusBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof statusBadgeVariants> {
  icon?: React.ReactNode;
}

export function StatusBadge({
  status = "neutral",
  size,
  icon,
  className,
  children,
  ...props
}: StatusBadgeProps) {
  const defaultIcon = React.useMemo(() => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />;
      case "warning":
        return <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />;
      case "danger":
        return <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />;
      case "brand":
        return <Info className="h-3 w-3 shrink-0" aria-hidden="true" />;
      default:
        return <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" aria-hidden="true" />;
    }
  }, [status]);

  return (
    <span
      className={cn(statusBadgeVariants({ status, size, className }))}
      {...props}
    >
      {icon ?? defaultIcon}
      <span>{children}</span>
    </span>
  );
}

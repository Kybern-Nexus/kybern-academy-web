"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Layers,
  Calendar,
  ClipboardCheck,
  ClipboardList,
  Bug,
  LayoutDashboard,
  BookOpenCheck,
  MessagesSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function InstructorNav() {
  const pathname = usePathname();

  const tabs = [
    {
      href: "/instructor",
      label: "Overview",
      icon: LayoutDashboard,
      exact: true,
    },
    { href: "/instructor/courses", label: "My courses", icon: BookOpenCheck },
    {
      href: "/instructor/curriculum",
      label: "Curriculum",
      icon: Layers,
    },
    {
      href: "/instructor/assignments",
      label: "Assignments",
      icon: ClipboardList,
    },
    {
      href: "/instructor/sessions",
      label: "Live sessions",
      icon: Calendar,
    },
    {
      href: "/instructor/grading",
      label: "Grading queue",
      icon: ClipboardCheck,
    },
    {
      href: "/instructor/labs",
      label: "Break-It Labs",
      icon: Bug,
    },
    { href: "/instructor/discussions", label: "Threads", icon: MessagesSquare },
  ];

  return (
    <div className="instructor-tabs">
      <div className="space-y-1">
        {tabs.map((tab) => {
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-surface-gold text-text-accent font-semibold"
                  : "text-text-muted hover:text-text-primary hover:bg-surface-subtle",
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

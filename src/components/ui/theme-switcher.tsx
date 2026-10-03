"use client";

import * as React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/providers/theme-provider";
import { cn } from "@/lib/utils";

interface ThemeSwitcherProps {
  className?: string;
  size?: "sm" | "md";
}

const emptySubscribe = () => () => {};

function useMounted() {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function ThemeSwitcher({ className, size = "md" }: ThemeSwitcherProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();

  const isDark = mounted ? resolvedTheme === "dark" : false;

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      id="themeToggle"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
      className={cn(
        "grid place-items-center rounded-lg transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b48b32]",
        size === "sm" ? "h-8 w-8" : "h-9 w-9",
        isDark
          ? "border border-[#34362f] bg-[#1d201b] text-[#e4c676] hover:bg-[#262923] hover:text-[#f3d994]"
          : "border border-[#e9e6df] bg-white/80 text-[#696a62] hover:bg-white hover:text-[#20231f] shadow-2xs",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

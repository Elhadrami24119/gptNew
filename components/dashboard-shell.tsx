"use client";

import { CommandPalette } from "@/components/command-palette/command-palette";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CommandPalette />
      {children}
    </>
  );
}

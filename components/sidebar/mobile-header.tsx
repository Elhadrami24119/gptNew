"use client";

import Link from "next/link";
import { Menu, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SidebarClient } from "@/components/sidebar/sidebar-client";
import type { User } from "@supabase/supabase-js";

interface MobileHeaderProps {
  user: User;
  profile: { full_name: string | null; email: string; avatar_url: string | null } | null;
}

export function MobileHeader({ user, profile }: MobileHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-border px-3 py-2 lg:hidden">
      <Sheet>
        <SheetTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Open menu" />}>
          <Menu className="size-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <SidebarClient userId={user.id} profile={profile} />
        </SheetContent>
      </Sheet>

      <Link href="/chat" className="text-base font-semibold">
        GPTNew
      </Link>

      <Button
        variant="ghost"
        size="icon-sm"
        render={<Link href="/chat" aria-label="New chat" />}
      >
        <Plus className="size-5" />
      </Button>
    </header>
  );
}

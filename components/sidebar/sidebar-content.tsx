"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/sidebar/user-menu";
import { ConversationList } from "@/components/sidebar/conversation-list";

interface SidebarContentProps {
  user: { id: string; email?: string };
  profile: { full_name: string | null; email: string; avatar_url: string | null } | null;
}

export function SidebarContent({ user, profile }: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between p-3">
        <Link
          href="/chat"
          className="text-lg font-semibold tracking-tight text-sidebar-foreground"
        >
          GPTNew
        </Link>
        <Button
          variant="ghost"
          size="icon-sm"
          render={<Link href="/chat" title="New conversation" />}
        >
          <Plus className="size-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 px-2">
        <ConversationList userId={user.id} />
      </ScrollArea>

      <Separator />

      <div className="flex items-center gap-1 p-3">
        <ThemeToggle />
        <UserMenu user={user} profile={profile} />
      </div>
    </div>
  );
}

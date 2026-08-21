import { SidebarClient } from "@/components/sidebar/sidebar-client";

interface SidebarProps {
  user: { id: string; email?: string };
  profile: { full_name: string | null; email: string; avatar_url: string | null } | null;
}

export function Sidebar({ user, profile }: SidebarProps) {
  return (
    <aside className="hidden w-64 flex-col border-r border-border bg-sidebar text-sidebar-foreground lg:flex">
      <SidebarClient userId={user.id} profile={profile} />
    </aside>
  );
}

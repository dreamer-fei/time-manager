"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ListTodo, PieChart, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  const navItems = [
    { href: "/review", label: t("nav.review"), icon: BookOpen },
    { href: "/plan", label: t("nav.plan"), icon: ListTodo },
    { href: "/stats", label: t("nav.stats"), icon: PieChart },
    { href: "/profile", label: t("nav.me"), icon: User },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex max-w-md">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] transition-colors active:scale-[0.96] active:bg-muted",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 2} />
              <span className={cn("leading-none", active && "font-medium")}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

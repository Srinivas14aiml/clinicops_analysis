
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Archive,
  LineChart,
  HelpCircle,
  Activity,
  Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patients", label: "Patients", icon: Users },
  { href: "/appointments", label: "Appointments", icon: Calendar },
  { href: "/inventory", label: "Inventory", icon: Archive },
  { href: "/analytics", label: "Analytics", icon: LineChart },
  { href: "/symptom-evaluator", label: "Symptom Evaluator", icon: Activity },
  { href: "/carebot", label: "CareBot", icon: Bot },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden md:flex md:items-center md:gap-4">
      {links.map((link) => {
        const isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href));
        return (
          <Button
            key={link.href}
            asChild
            variant={isActive ? "secondary" : "ghost"}
            size="sm"
          >
            <Link href={link.href}>
              <span>{link.label}</span>
            </Link>
          </Button>
        );
      })}
    </nav>
  );
}

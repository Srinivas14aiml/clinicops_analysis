import { Logo } from "@/components/logo";
import { UserNav } from "@/components/user-nav";
import Link from "next/link";
import { MainNav } from "@/components/main-nav";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <div className="min-h-screen w-full bg-background">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard" key="dashboard-link">
                    <Logo />
                </Link>
            </div>
            <div className="flex-1" />
            <div className="flex items-center gap-4">
              <MainNav />
              <UserNav />
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            {children}
          </main>
      </div>
  );
}

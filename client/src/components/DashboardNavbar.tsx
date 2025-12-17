import { Link, useLocation } from "wouter";
import { LayoutDashboard, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardNavbar() {
  const [location] = useLocation();

  const isActive = (path: string) =>
    location === path
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:bg-muted";

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2 font-semibold">
          <LayoutDashboard className="w-5 h-5" />
          <span className="hidden sm:inline">Dashboard Builder</span>
        </div>

        <nav className="flex gap-2">
          <Link href="/">
            <Button
              size="sm"
              variant="ghost"
              className={isActive("/")}
            >
              <LayoutDashboard className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Dashboard</span>
            </Button>
          </Link>

          <Link href="/orders">
            <Button
              size="sm"
              variant="ghost"
              className={isActive("/orders")}
            >
              <ShoppingCart className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Orders</span>
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}

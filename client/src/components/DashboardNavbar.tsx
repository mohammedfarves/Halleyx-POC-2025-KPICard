import { Link, useLocation } from "wouter";
import { LayoutDashboard, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

// Import as a standard file path
import MyLogoUrl from "./halleyx-logo-line-black.05c516d1.svg"; 

export default function DashboardNavbar() {
  const [location] = useLocation();

  const isActive = (path: string) =>
    location === path
      ? "bg-primary text-primary-foreground"
      : "text-muted-foreground hover:bg-muted";

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="flex items-center justify-between px-4 h-16"> {/* Increased header height from h-14 to h-16 */}
        
        {/* LOGO SECTION */}
        <div className="flex items-center gap-3 font-semibold">
          <Link href="/" className="flex items-center gap-3">
            {/* Increased size to w-12 h-12 (48px). 
                Adjust to w-10 (40px) or w-14 (56px) based on your preference. 
            */}
            <img 
              src={MyLogoUrl} 
              alt="Logo" 
              className="w-12 h-12 object-contain" 
              style={{ minWidth: '118px' }} 
            />
            <span className="hidden sm:inline text-foreground font-bold text-xl tracking-tight">
            
            </span>
          </Link>
        </div>

        {/* NAVIGATION LINKS */}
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

import { useEffect } from "react";
import { Link } from "wouter";
import { useDashboard } from "@/context/DashboardContext";
import DashboardNavbar from "@/components/DashboardNavbar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LayoutDashboard, Settings } from "lucide-react";
import WidgetRenderer from "../widgets/WidgetRenderer";
import { ResponsiveGridLayout, useContainerWidth } from "react-grid-layout";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

const DATE_FILTERS = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "7days", label: "Last 7 Days" },
  { value: "30days", label: "Last 30 Days" },
  { value: "90days", label: "Last 90 Days" },
];

export default function Dashboard() {
  const {
    widgets,
    loadFromServer,
    dateFilter,
    setDateFilter,
    isLoading,
  } = useDashboard();

  const { width, containerRef, mounted } = useContainerWidth({
    measureBeforeMount: false,
  });

  useEffect(() => {
    loadFromServer();
  }, [loadFromServer]);

  const layout = widgets.map((w) => ({
    i: w.id,
    x: w.x,
    y: w.y,
    w: w.w,
    h: w.h,
    static: true,
  }));

  return (
    <>
      {/* ✅ NAVBAR */}
      <DashboardNavbar />

      {/* ✅ PAGE CONTENT */}
      <div className="p-4 sm:p-6">
        {/* HEADER */}
        <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </h1>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DATE_FILTERS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Link href="/configure">
              <Button className="w-full sm:w-auto">
                <Settings className="w-4 h-4 mr-2" />
                Configure Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* BODY */}
        {isLoading ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            Loading dashboard...
          </div>
        ) : widgets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground mb-4">
              No widgets configured
            </p>
            <Link href="/configure">
              <Button>
                <Settings className="w-4 h-4 mr-2" />
                Configure Dashboard
              </Button>
            </Link>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="bg-muted/30 rounded-lg p-3 sm:p-4 min-h-[500px]"
          >
            {mounted && (
              <ResponsiveGridLayout
                layouts={{
                  lg: layout,
                  md: layout,
                  sm: layout,
                  xs: layout,
                }}
                breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480 }}
                cols={{ lg: 12, md: 8, sm: 4, xs: 2 }}
                rowHeight={90}
                width={width}
                isDraggable={false}
                isResizable={false}
                margin={[12, 12]}
              >
                {widgets.map((widget) => (
                  <div
                    key={widget.id}
                    className="bg-card border rounded-lg overflow-hidden"
                  >
                    <WidgetRenderer
                      widget={widget}
                      dateFilter={dateFilter}
                    />
                  </div>
                ))}
              </ResponsiveGridLayout>
            )}
          </div>
        )}
      </div>
    </>
  );
}

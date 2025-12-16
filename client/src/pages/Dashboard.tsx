import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useDashboard } from "@/context/DashboardContext";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, LayoutDashboard } from "lucide-react";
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
  const { widgets, loadFromServer, dateFilter, setDateFilter, isLoading } = useDashboard();
  const { width, containerRef, mounted } = useContainerWidth({ measureBeforeMount: false });

  useEffect(() => {
    loadFromServer();
  }, [loadFromServer]);

  const layout = widgets.map((widget) => ({
    i: widget.id,
    x: widget.x,
    y: widget.y,
    w: widget.w,
    h: widget.h,
    static: true,
  }));

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6" />
          Dashboard
        </h1>
        <div className="flex gap-4 items-center">
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DATE_FILTERS.map((filter) => (
                <SelectItem key={filter.value} value={filter.value}>
                  {filter.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Link href="/configure">
            <Button>
              <Settings className="w-4 h-4 mr-2" />
              Configure Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading dashboard...</div>
        </div>
      ) : widgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg">
          <LayoutDashboard className="w-12 h-12 text-muted-foreground mb-4" />
          <p className="text-lg text-muted-foreground mb-4">No widgets configured yet</p>
          <Link href="/configure">
            <Button>
              <Settings className="w-4 h-4 mr-2" />
              Configure Dashboard
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-muted/30 rounded-lg p-4 min-h-[600px]" ref={containerRef}>
          {mounted && (
            <ResponsiveGridLayout
              className="layout"
              layouts={{ lg: layout, md: layout, sm: layout }}
              breakpoints={{ lg: 1200, md: 996, sm: 768 }}
              cols={{ lg: 12, md: 8, sm: 4 }}
              rowHeight={80}
              width={width}
              isDraggable={false}
              isResizable={false}
              margin={[16, 16]}
            >
              {widgets.map((widget) => (
                <div key={widget.id} className="bg-card rounded-lg shadow-sm border overflow-hidden">
                  <WidgetRenderer widget={widget} dateFilter={dateFilter} />
                </div>
              ))}
            </ResponsiveGridLayout>
          )}
        </div>
      )}
    </div>
  );
}

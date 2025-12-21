import { useState, useCallback } from "react";
import { Link } from "wouter";
import { useDashboard, type WidgetConfig } from "@/context/DashboardContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ArrowLeft, Save, BarChart3, LineChart, AreaChart, PieChart, Table2, Hash, Settings, Trash2, ScatterChart } from "lucide-react";
import { GridLayout, useContainerWidth, type LayoutItem } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { nanoid } from "@/lib/utils";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const WIDGET_TYPES = [
  { type: "bar", label: "Bar Chart", icon: BarChart3 },
  { type: "line", label: "Line Chart", icon: LineChart },
  { type: "area", label: "Area Chart", icon: AreaChart },
  { type: "scatter", label: "Scatter Plot", icon: ScatterChart },
  { type: "pie", label: "Pie Chart", icon: PieChart },
  { type: "table", label: "Table", icon: Table2 },
  { type: "kpi", label: "KPI Card", icon: Hash },
] as const;

const METRICS = [
  { value: "totalOrders", label: "Total Orders" },
  { value: "totalRevenue", label: "Total Revenue" },
  { value: "averageOrderValue", label: "Average Order Value" },
  { value: "totalQuantity", label: "Total Quantity" },
];

const AGGREGATIONS = [
  { value: "sum", label: "Sum" },
  { value: "avg", label: "Average" },
  { value: "count", label: "Count" },
];

const DATA_FIELDS = [
  { value: "product", label: "Product" },
  { value: "status", label: "Status" },
  { value: "customerName", label: "Customer" },
  { value: "quantity", label: "Quantity" },
  { value: "totalAmount", label: "Total Amount" },
  { value: "unitPrice", label: "Unit Price" },
];

export default function DashboardConfig() {
  const { widgets, setWidgets, addWidget, updateWidget, removeWidget, saveToServer, isLoading } = useDashboard();
  const [selectedWidget, setSelectedWidget] = useState<WidgetConfig | null>(null);
  const [deleteWidgetId, setDeleteWidgetId] = useState<string | null>(null);
  const { width, containerRef, mounted } = useContainerWidth({ measureBeforeMount: false });

  const handleAddWidget = (type: WidgetConfig["type"]) => {
    const newWidget: WidgetConfig = {
      id: nanoid(),
      type,
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Widget`,
      config: getDefaultConfig(type),
      x: 0,
      y: Infinity,
      w: type === "kpi" ? 3 : type === "table" ? 6 : 4,
      h: type === "kpi" ? 2 : type === "table" ? 4 : 3,
    };
    addWidget(newWidget);
  };

  const getDefaultConfig = (type: WidgetConfig["type"]) => {
    switch (type) {
      case "kpi":
        return { metric: "totalRevenue", aggregation: "sum", format: "currency", decimals: 2 };
      case "pie":
        return { category: "status", showLegend: true };
      case "table":
        return { columns: ["customerName", "product", "quantity", "totalAmount"], sortField: "totalAmount", sortOrder: "desc", pageSize: 10, fontSize: 14, headerBgColor: "#f1f5f9" };
      default:
        return { xAxis: "product", yAxis: "totalAmount", color: "#67B18B", showLabels: false };
    }
  };

  const handleLayoutChange = useCallback((newLayout: LayoutItem[]) => {
    const updatedWidgets = widgets.map((widget) => {
      const layoutItem = newLayout.find((l) => l.i === widget.id);
      if (layoutItem) {
        return { ...widget, x: layoutItem.x, y: layoutItem.y, w: layoutItem.w, h: layoutItem.h };
      }
      return widget;
    });
    setWidgets(updatedWidgets);
  }, [widgets, setWidgets]);

  const handleConfigChange = (key: string, value: any) => {
    if (selectedWidget) {
      const updatedConfig = { ...selectedWidget.config, [key]: value };
      updateWidget(selectedWidget.id, { config: updatedConfig });
      setSelectedWidget({ ...selectedWidget, config: updatedConfig });
    }
  };

  const handleTitleChange = (title: string) => {
    if (selectedWidget) {
      updateWidget(selectedWidget.id, { title });
      setSelectedWidget({ ...selectedWidget, title });
    }
  };

  const layout: LayoutItem[] = widgets.map((widget) => ({
    i: widget.id,
    x: widget.x, y: widget.y, w: widget.w, h: widget.h,
    minW: 2, minH: 2,
  }));

  return (
    <div className="flex h-screen flex-col md:flex-row bg-background">
      {/* SIDEBAR (DESKTOP) */}
      <div className="hidden md:flex w-64 border-r bg-muted/30 p-4 flex-col">
        <Link href="/">
          <Button variant="ghost" className="w-full justify-start mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
        <h2 className="font-semibold mb-4 text-slate-700">Add Widgets</h2>
        <div className="space-y-2 flex-1">
          {WIDGET_TYPES.map(({ type, label, icon: Icon }) => (
            <Button
              key={type}
              variant="outline"
              className="w-full justify-start border-slate-200 hover:border-primary"
              onClick={() => handleAddWidget(type as WidgetConfig["type"])}
            >
              <Icon className="w-4 h-4 mr-2 text-slate-500" /> {label}
            </Button>
          ))}
        </div>
        <Button onClick={saveToServer} disabled={isLoading} className="mt-4 bg-[#67B18B] text-white hover:bg-[#569b78]">
          <Save className="w-4 h-4 mr-2" /> {isLoading ? "Saving..." : "Save Configuration"}
        </Button>
      </div>

      {/* MAIN VIEW */}
      <div className="flex-1 p-4 md:p-8 overflow-auto">
        
        {/* MOBILE TOP BAR NAVIGATION */}
        <div className="md:hidden flex flex-col gap-4 mb-6">
          <Link href="/">
            <Button variant="outline" className="w-full justify-start py-6 active:bg-slate-50 border-slate-300">
              <ArrowLeft className="w-5 h-5 mr-3 text-primary" />
              <span className="font-semibold">Back to Dashboard</span>
            </Button>
          </Link>
          
          <h1 className="text-2xl font-bold">Configure Dashboard</h1>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button className="w-full h-12 text-lg shadow-sm">Add Widget</Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh] rounded-t-3xl p-6 flex flex-col">
              <SheetHeader><SheetTitle className="text-xl">Add New Widget</SheetTitle></SheetHeader>
              <div className="grid grid-cols-2 gap-3 mt-6 overflow-y-auto flex-1 pb-4">
                {WIDGET_TYPES.map(({ type, label, icon: Icon }) => (
                  <Button key={type} variant="outline" className="h-20 flex-col gap-2 border-2 active:border-primary" onClick={() => handleAddWidget(type)}>
                    <Icon className="w-6 h-6" />
                    <span className="text-[10px] font-bold uppercase">{label}</span>
                  </Button>
                ))}
              </div>
              <div className="pt-4 pb-2 border-t mt-auto">
                <Button onClick={saveToServer} disabled={isLoading} className="w-full h-14 text-lg bg-[#67B18B] shadow-lg">
                  <Save className="w-5 h-5 mr-2" /> {isLoading ? "Saving..." : "Save Configuration"}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <h1 className="hidden md:block text-2xl font-bold mb-6 text-slate-800">Configure Dashboard</h1>

        <div ref={containerRef} className="min-h-[70vh] border-2 border-dashed rounded-xl bg-slate-50/50 p-4">
          {mounted && (widgets.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400">Add a widget to begin.</div>
          ) : (
            <GridLayout
              className="layout"
              layout={layout}
              cols={width < 640 ? 2 : 12}
              rowHeight={85}
              width={width || 1000}
              onLayoutChange={handleLayoutChange}
              draggableCancel=".no-drag"
            >
              {widgets.map((widget) => (
                <div key={widget.id} className="bg-white rounded-xl shadow-lg border-2 overflow-hidden flex flex-col group">
                  <div className="flex items-center justify-between p-3 border-b bg-muted/30">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 truncate pr-4">{widget.title}</span>
                    <div className="flex gap-1 no-drag">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onPointerDown={(e) => { e.stopPropagation(); setSelectedWidget(widget); }}><Settings className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onPointerDown={(e) => { e.stopPropagation(); setDeleteWidgetId(widget.id); }}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </div>
                  <div className="flex-1 flex items-center justify-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">{widget.type}</div>
                </div>
              ))}
            </GridLayout>
          ))}
        </div>
      </div>

      {/* SETTINGS DRAWER - ALL EXTRA OPTIONS RESTORED */}
      <Sheet open={!!selectedWidget} onOpenChange={() => setSelectedWidget(null)}>
        <SheetContent className="w-full sm:w-[450px] overflow-y-auto border-l-4 border-[#67B18B]">
          <SheetHeader className="mb-6"><SheetTitle className="text-xl font-bold flex items-center gap-2"><Settings className="w-5 h-5 text-[#67B18B]" /> Widget Settings</SheetTitle></SheetHeader>
          {selectedWidget && (
            <div className="space-y-6 pb-20">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase">Widget Display Title</Label>
                <Input className="h-12 focus:border-[#67B18B]" value={selectedWidget.title} onChange={(e) => handleTitleChange(e.target.value)} />
              </div>

              <hr />

              {/* KPI OPTIONS */}
              {selectedWidget.type === "kpi" && (
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Primary Metric</Label>
                    <Select value={selectedWidget.config.metric} onValueChange={(v) => handleConfigChange("metric", v)}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>{METRICS.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Value Format</Label>
                    <Select value={selectedWidget.config.format} onValueChange={(v) => handleConfigChange("format", v)}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="number">Plain Number</SelectItem><SelectItem value="currency">Currency ($)</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* CHART OPTIONS */}
              {["bar", "line", "area", "scatter"].includes(selectedWidget.type) && (
                <div className="space-y-4">
                  <div className="space-y-2"><Label>X-Axis Dimension</Label>
                    <Select value={selectedWidget.config.xAxis} onValueChange={(v) => handleConfigChange("xAxis", v)}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>{DATA_FIELDS.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Y-Axis Data</Label>
                    <Select value={selectedWidget.config.yAxis} onValueChange={(v) => handleConfigChange("yAxis", v)}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>{DATA_FIELDS.filter(f => ["quantity", "totalAmount", "unitPrice"].includes(f.value)).map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Brand Color</Label><Input type="color" className="h-10 p-1 w-full" value={selectedWidget.config.color || "#67B18B"} onChange={(e) => handleConfigChange("color", e.target.value)} /></div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"><Label className="font-medium">Show Data Labels</Label><Switch checked={selectedWidget.config.showLabels || false} onCheckedChange={(v) => handleConfigChange("showLabels", v)} /></div>
                </div>
              )}

              {/* PIE OPTIONS */}
              {selectedWidget.type === "pie" && (
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Category Breakdown</Label>
                    <Select value={selectedWidget.config.category} onValueChange={(v) => handleConfigChange("category", v)}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="status">Order Status</SelectItem><SelectItem value="product">Product Type</SelectItem><SelectItem value="customerName">Customer Name</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"><Label>Show Legend</Label><Switch checked={selectedWidget.config.showLegend || false} onCheckedChange={(v) => handleConfigChange("showLegend", v)} /></div>
                </div>
              )}

              {/* TABLE OPTIONS */}
              {selectedWidget.type === "table" && (
                <div className="space-y-4">
                  <div className="space-y-2"><Label>Sort By Field</Label>
                    <Select value={selectedWidget.config.sortField} onValueChange={(v) => handleConfigChange("sortField", v)}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>{DATA_FIELDS.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Font Size (px)</Label><Input type="number" className="h-11" value={selectedWidget.config.fontSize || 13} onChange={(e) => handleConfigChange("fontSize", parseInt(e.target.value) || 13)} /></div>
                </div>
              )}

              <Button onClick={() => setSelectedWidget(null)} className="w-full h-12 text-lg bg-[#67B18B] text-white shadow-lg">Done</Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* DELETE CONFIRM */}
      <AlertDialog open={!!deleteWidgetId} onOpenChange={() => setDeleteWidgetId(null)}>
        <AlertDialogContent className="rounded-2xl"><AlertDialogHeader><AlertDialogTitle>Delete Widget?</AlertDialogTitle></AlertDialogHeader><AlertDialogFooter className="flex gap-2"><AlertDialogCancel className="flex-1">Cancel</AlertDialogCancel><AlertDialogAction className="flex-1 bg-destructive" onClick={() => { if (deleteWidgetId) { removeWidget(deleteWidgetId); setDeleteWidgetId(null); } }}>Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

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
        return { xAxis: "product", yAxis: "totalAmount", color: "#3b82f6", showLabels: false };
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
    x: widget.x,
    y: widget.y,
    w: widget.w,
    h: widget.h,
    minW: 2,
    minH: 2,
  }));

  return (
    <div className="flex h-screen flex-col md:flex-row">
      <div className="hidden md:flex w-64 border-r bg-muted/30 p-4 flex-col">
        <Link href="/">
          <Button variant="ghost" className="w-full justify-start mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <h2 className="font-semibold mb-4">Add Widgets</h2>
        <div className="space-y-2 flex-1">
          {WIDGET_TYPES.map(({ type, label, icon: Icon }) => (
            <Button
              key={type}
              variant="outline"
              className="w-full justify-start"
              onClick={() => handleAddWidget(type as WidgetConfig["type"])}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </Button>
          ))}
        </div>
        <Button onClick={saveToServer} disabled={isLoading} className="mt-4">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? "Saving..." : "Save Configuration"}
        </Button>
      </div>

      <div className="flex-1 p-6 overflow-auto">
  <h1 className="text-2xl font-bold mb-6">
    Configure Dashboard
  </h1>
  {/* MOBILE ADD WIDGET */}
<div className="md:hidden mb-4">
  <Sheet>
    <SheetTrigger asChild>
      <Button className="w-full">
        Add Widget
      </Button>
    </SheetTrigger>

    <SheetContent side="bottom" className="h-[70vh]">
      <SheetHeader>
        <SheetTitle>Add Widgets</SheetTitle>
      </SheetHeader>

      <div className="grid grid-cols-2 gap-3 mt-4">
        {WIDGET_TYPES.map(({ type, label, icon: Icon }) => (
          <Button
            key={type}
            variant="outline"
            className="justify-start"
            onClick={() => handleAddWidget(type)}
          >
            <Icon className="w-4 h-4 mr-2" />
            {label}
          </Button>
        ))}
      </div>

      <Button
        onClick={saveToServer}
        disabled={isLoading}
        className="mt-4 w-full"
      >
        Save Configuration
      </Button>
    </SheetContent>
  </Sheet>
</div>

       {widgets.length === 0 ? (
  <div
    ref={containerRef}
    className="figma-grid flex items-center justify-center"
  >
    <p className="text-muted-foreground">
      Click a widget from the sidebar to add it to your dashboard
    </p>
  </div>
) : (
         <div
  ref={containerRef}
  className="figma-grid min-h-[60vh] overflow-x-hidden"
>


            {mounted && (
             <GridLayout
                className="layout"
                layout={layout}
                cols ={width < 640 ? 2 : 12}
                rowHeight={80}
                width={width || 900}
                isDraggable={true}
                isResizable={true}
                margin={[16, 16]}
              >
                {widgets.map((widget) => (
  <div
    key={widget.id}
    className="bg-card rounded-lg shadow-sm border overflow-hidden group relative"
  >
    <div className="h-full flex flex-col">

      {/* HEADER */}
      <div className="flex items-center justify-between p-2 border-b bg-muted/50">
        <span className="text-sm font-medium truncate">
          {widget.title}
        </span>

        {/* ACTIONS */}
        <div
          className="
            flex gap-1
            opacity-100 md:opacity-0
            md:group-hover:opacity-100
            transition-opacity
          "
        >
          {/* EDIT */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setSelectedWidget(widget)}
          >
            <Settings className="w-4 h-4" />
          </Button>

          {/* DELETE */}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive"
            onClick={() => setDeleteWidgetId(widget.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* BODY */}
      <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm p-2">
        {widget.type.charAt(0).toUpperCase() + widget.type.slice(1)} Widget
      </div>
    </div>
  </div>
))}


              </GridLayout>
            )}
          </div>
        )}
      </div>

      <Sheet open={!!selectedWidget} onOpenChange={() => setSelectedWidget(null)}>
        <SheetContent className="w-80">
          <SheetHeader>
            <SheetTitle>Widget Settings</SheetTitle>
          </SheetHeader>
          {selectedWidget && (
            <div className="mt-6 space-y-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={selectedWidget.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                />
              </div>

              {selectedWidget.type === "kpi" && (
                <>
                  <div>
                    <Label>Metric</Label>
                    <Select value={selectedWidget.config.metric} onValueChange={(v) => handleConfigChange("metric", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {METRICS.map((m) => (
                          <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Aggregation</Label>
                    <Select value={selectedWidget.config.aggregation} onValueChange={(v) => handleConfigChange("aggregation", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {AGGREGATIONS.map((a) => (
                          <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Format</Label>
                    <Select value={selectedWidget.config.format} onValueChange={(v) => handleConfigChange("format", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="number">Number</SelectItem>
                        <SelectItem value="currency">Currency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Decimal Places</Label>
                    <Input
                      type="number"
                      min="0"
                      max="4"
                      value={selectedWidget.config.decimals || 0}
                      onChange={(e) => handleConfigChange("decimals", parseInt(e.target.value))}
                    />
                  </div>
                </>
              )}

              {["bar", "line", "area", "scatter"].includes(selectedWidget.type) && (
                <>
                  <div>
                    <Label>X-Axis</Label>
                    <Select value={selectedWidget.config.xAxis} onValueChange={(v) => handleConfigChange("xAxis", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {DATA_FIELDS.map((f) => (
                          <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Y-Axis</Label>
                    <Select value={selectedWidget.config.yAxis} onValueChange={(v) => handleConfigChange("yAxis", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {DATA_FIELDS.filter(f => ["quantity", "totalAmount", "unitPrice"].includes(f.value)).map((f) => (
                          <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Color</Label>
                    <Input
                      type="color"
                      value={selectedWidget.config.color || "#3b82f6"}
                      onChange={(e) => handleConfigChange("color", e.target.value)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Show Data Labels</Label>
                    <Switch
                      checked={selectedWidget.config.showLabels || false}
                      onCheckedChange={(v) => handleConfigChange("showLabels", v)}
                    />
                  </div>
                </>
              )}

              {selectedWidget.type === "pie" && (
                <>
                  <div>
                    <Label>Category</Label>
                    <Select value={selectedWidget.config.category} onValueChange={(v) => handleConfigChange("category", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="status">Status</SelectItem>
                        <SelectItem value="product">Product</SelectItem>
                        <SelectItem value="customerName">Customer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Show Legend</Label>
                    <Switch
                      checked={selectedWidget.config.showLegend || false}
                      onCheckedChange={(v) => handleConfigChange("showLegend", v)}
                    />
                  </div>
                </>
              )}

              {selectedWidget.type === "table" && (
                <>
                  <div>
                    <Label>Page Size</Label>
                    <Select value={String(selectedWidget.config.pageSize)} onValueChange={(v) => handleConfigChange("pageSize", parseInt(v))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="15">15</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Sort By</Label>
                    <Select value={selectedWidget.config.sortField} onValueChange={(v) => handleConfigChange("sortField", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {DATA_FIELDS.map((f) => (
                          <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Sort Order</Label>
                    <Select value={selectedWidget.config.sortOrder} onValueChange={(v) => handleConfigChange("sortOrder", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="asc">Ascending</SelectItem>
                        <SelectItem value="desc">Descending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Font Size</Label>
                    <Input
                      type="number"
                      min="10"
                      max="20"
                      value={selectedWidget.config.fontSize || 14}
                      onChange={(e) => handleConfigChange("fontSize", parseInt(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Header Background</Label>
                    <Input
                      type="color"
                      value={selectedWidget.config.headerBgColor || "#f1f5f9"}
                      onChange={(e) => handleConfigChange("headerBgColor", e.target.value)}
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deleteWidgetId} onOpenChange={() => setDeleteWidgetId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Widget</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this widget? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (deleteWidgetId) {
                  removeWidget(deleteWidgetId);
                  setDeleteWidgetId(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

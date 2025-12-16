import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchOrders, fetchOrderStats } from "@/services/api";
import type { WidgetConfig } from "@/context/DashboardContext";
import type { Order } from "@shared/schema";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList
} from "recharts";

interface WidgetRendererProps {
  widget: WidgetConfig;
  dateFilter: string;
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899"];

export default function WidgetRenderer({ widget, dateFilter }: WidgetRendererProps) {
  const { data: orders = [] } = useQuery({
    queryKey: ["orders", dateFilter],
    queryFn: () => fetchOrders(dateFilter),
  });

  const { data: stats } = useQuery({
    queryKey: ["orderStats", dateFilter],
    queryFn: () => fetchOrderStats(dateFilter),
  });

  const getChartData = () => {
    const { xAxis, yAxis } = widget.config;
    const grouped = orders.reduce((acc: Record<string, number>, order: Order) => {
      const key = String(order[xAxis as keyof Order] || "Unknown");
      const value = parseFloat(String(order[yAxis as keyof Order])) || 0;
      acc[key] = (acc[key] || 0) + value;
      return acc;
    }, {});
    
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  };

  const getPieData = () => {
    const { category } = widget.config;
    const grouped = orders.reduce((acc: Record<string, number>, order: Order) => {
      const key = String(order[category as keyof Order] || "Unknown");
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  };

  const formatValue = (value: number) => {
    if (widget.config.format === "currency") {
      return `$${value.toFixed(widget.config.decimals || 2)}`;
    }
    return value.toFixed(widget.config.decimals || 0);
  };

  const renderKPI = () => {
    if (!stats) return <div className="flex items-center justify-center h-full">Loading...</div>;
    
    const metricValue = stats[widget.config.metric as keyof typeof stats];
    const value = typeof metricValue === "number" ? metricValue : 0;
    
    return (
      <div className="flex flex-col items-center justify-center h-full p-4">
        <div className="text-3xl font-bold">{formatValue(value)}</div>
        <div className="text-sm text-muted-foreground mt-1">{widget.title}</div>
      </div>
    );
  };

  const renderBarChart = () => {
    const data = getChartData();
    const { color, showLabels } = widget.config;
    
    return (
      <div className="p-4 h-full">
        <div className="text-sm font-medium mb-2">{widget.title}</div>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="value" fill={color || "#3b82f6"}>
              {showLabels && <LabelList dataKey="value" position="top" fontSize={10} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderLineChart = () => {
    const data = getChartData();
    const { color, showLabels } = widget.config;
    
    return (
      <div className="p-4 h-full">
        <div className="text-sm font-medium mb-2">{widget.title}</div>
        <ResponsiveContainer width="100%" height="85%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke={color || "#3b82f6"} strokeWidth={2}>
              {showLabels && <LabelList dataKey="value" position="top" fontSize={10} />}
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderAreaChart = () => {
    const data = getChartData();
    const { color, showLabels } = widget.config;
    
    return (
      <div className="p-4 h-full">
        <div className="text-sm font-medium mb-2">{widget.title}</div>
        <ResponsiveContainer width="100%" height="85%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Area type="monotone" dataKey="value" fill={color || "#3b82f6"} stroke={color || "#3b82f6"} fillOpacity={0.3}>
              {showLabels && <LabelList dataKey="value" position="top" fontSize={10} />}
            </Area>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderScatterChart = () => {
    const data = getChartData();
    const { color } = widget.config;
    
    return (
      <div className="p-4 h-full">
        <div className="text-sm font-medium mb-2">{widget.title}</div>
        <ResponsiveContainer width="100%" height="85%">
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} type="category" />
            <YAxis dataKey="value" tick={{ fontSize: 10 }} />
            <Tooltip />
            <Scatter data={data} fill={color || "#3b82f6"} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderPieChart = () => {
    const data = getPieData();
    const { showLegend } = widget.config;
    
    return (
      <div className="p-4 h-full">
        <div className="text-sm font-medium mb-2">{widget.title}</div>
        <ResponsiveContainer width="100%" height="85%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius="70%"
              label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            {showLegend && <Legend />}
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderTable = () => {
    const { columns = [], sortField, sortOrder, pageSize = 10, fontSize = 14, headerBgColor = "#f1f5f9" } = widget.config;
    const [page, setPage] = useState(0);
    
    const sortedOrders = [...orders].sort((a, b) => {
      const aVal = a[sortField as keyof Order];
      const bVal = b[sortField as keyof Order];
      if (sortOrder === "desc") {
        return String(bVal).localeCompare(String(aVal), undefined, { numeric: true });
      }
      return String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
    });
    
    const paginatedOrders = sortedOrders.slice(page * pageSize, (page + 1) * pageSize);
    const totalPages = Math.ceil(orders.length / pageSize);
    
    const columnLabels: Record<string, string> = {
      customerName: "Customer",
      product: "Product",
      quantity: "Qty",
      totalAmount: "Total",
      unitPrice: "Price",
      status: "Status",
    };
    
    return (
      <div className="p-2 h-full flex flex-col" style={{ fontSize }}>
        <div className="text-sm font-medium mb-2">{widget.title}</div>
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left">
            <thead>
              <tr style={{ backgroundColor: headerBgColor }}>
                {columns.map((col: string) => (
                  <th key={col} className="p-1 border-b font-medium">{columnLabels[col] || col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedOrders.map((order: Order) => (
                <tr key={order.id} className="border-b hover:bg-muted/50">
                  {columns.map((col: string) => (
                    <td key={col} className="p-1">
                      {col === "totalAmount" || col === "unitPrice" 
                        ? `$${parseFloat(String(order[col as keyof Order])).toFixed(2)}`
                        : String(order[col as keyof Order])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-2 text-xs">
            <button 
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-2 py-1 border rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span>Page {page + 1} of {totalPages}</span>
            <button 
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-2 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    );
  };

  switch (widget.type) {
    case "kpi":
      return renderKPI();
    case "bar":
      return renderBarChart();
    case "line":
      return renderLineChart();
    case "area":
      return renderAreaChart();
    case "scatter":
      return renderScatterChart();
    case "pie":
      return renderPieChart();
    case "table":
      return renderTable();
    default:
      return <div className="flex items-center justify-center h-full text-muted-foreground">Unknown widget type</div>;
  }
}

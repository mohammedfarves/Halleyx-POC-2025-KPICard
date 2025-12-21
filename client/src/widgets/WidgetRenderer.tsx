import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchOrders, fetchOrderStats } from "@/services/api";
import type { WidgetConfig } from "@/context/DashboardContext";
import type { Order } from "@shared/schema";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LabelList,
} from "recharts";

interface WidgetRendererProps {
  widget: WidgetConfig;
  dateFilter: string;
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899"];

// Mapping internal database keys to readable labels for the table
const COLUMN_LABELS: Record<string, string> = {
  customerName: "Customer",
  product: "Product",
  quantity: "Qty",
  totalAmount: "Total",
  unitPrice: "Price",
  status: "Status",
};

export default function WidgetRenderer({ widget, dateFilter }: WidgetRendererProps) {
  /* ---------------- DATA FETCHING ---------------- */
  const { data: orders = [] } = useQuery({
    queryKey: ["orders", dateFilter],
    queryFn: () => fetchOrders(dateFilter),
  });

  const { data: stats } = useQuery({
    queryKey: ["orderStats", dateFilter],
    queryFn: () => fetchOrderStats(dateFilter),
  });

  /* ---------------- MEMOIZED CHART DATA ---------------- */
  const chartData = useMemo(() => {
    if (!orders.length) return [];
    const { xAxis, yAxis } = widget.config;

    const grouped: Record<string, number> = {};
    for (const order of orders) {
      const key = String(order[xAxis as keyof Order] ?? "Unknown");
      const value = Number(order[yAxis as keyof Order]) || 0;
      grouped[key] = (grouped[key] || 0) + value;
    }

    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [orders, widget.config]);

  const pieData = useMemo(() => {
    if (!orders.length) return [];
    const { category } = widget.config;

    const grouped: Record<string, number> = {};
    for (const order of orders) {
      const key = String(order[category as keyof Order] ?? "Unknown");
      grouped[key] = (grouped[key] || 0) + 1;
    }

    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [orders, widget.config]);

  /* ---------------- HELPERS ---------------- */
  const formatValue = (value: number) => {
    if (widget.config.format === "currency") {
      return `$${value.toFixed(widget.config.decimals ?? 2)}`;
    }
    return value.toFixed(widget.config.decimals ?? 0);
  };

  /* ---------------- KPI RENDERER ---------------- */
  if (widget.type === "kpi") {
    if (!stats) return <div className="flex items-center justify-center h-full text-muted-foreground text-xs">Loading...</div>;

    const raw = stats[widget.config.metric as keyof typeof stats];
    const value = typeof raw === "number" ? raw : 0;

    return (
      <div className="flex flex-col items-center justify-center h-full p-4 text-center">
        <div className="text-2xl sm:text-3xl font-bold text-primary">{formatValue(value)}</div>
        <div className="text-xs sm:text-sm text-muted-foreground mt-1 font-medium">
          {widget.title}
        </div>
      </div>
    );
  }

  /* ---------------- TABLE RENDERER ---------------- */
  if (widget.type === "table") {
    const {
      columns = [],
      sortField,
      sortOrder,
      pageSize = 10,
      fontSize = 13,
      headerBgColor = "#f1f5f9",
    } = widget.config;

    const [page, setPage] = useState(0);

    const sorted = useMemo(() => {
      return [...orders].sort((a, b) => {
        const av = a[sortField as keyof Order];
        const bv = b[sortField as keyof Order];
        return sortOrder === "desc"
          ? String(bv).localeCompare(String(av), undefined, { numeric: true })
          : String(av).localeCompare(String(bv), undefined, { numeric: true });
      });
    }, [orders, sortField, sortOrder]);

    const paginated = sorted.slice(page * pageSize, (page + 1) * pageSize);
    const totalPages = Math.ceil(sorted.length / pageSize);

    return (
      <div className="p-3 h-full flex flex-col overflow-hidden" style={{ fontSize }}>
        <div className="font-bold text-sm mb-2 text-slate-700">{widget.title}</div>
        <div className="flex-1 overflow-auto border rounded-md">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10">
              <tr style={{ backgroundColor: headerBgColor }}>
                {columns.map((c: string) => (
                  <th key={c} className="p-2 border-b font-semibold text-slate-600">
                    {COLUMN_LABELS[c] || c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((o) => (
                <tr key={o.id} className="border-b hover:bg-slate-50 transition-colors">
                  {columns.map((c: string) => (
                    <td key={c} className="p-2">
                      {c === "totalAmount" || c === "unitPrice"
                        ? `$${Number(o[c as keyof Order]).toFixed(2)}`
                        : String(o[c as keyof Order])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-3 text-[10px] font-medium">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 bg-secondary rounded-md shadow-sm disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-slate-500 uppercase tracking-widest">
              {page + 1} OF {totalPages}
            </span>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 bg-secondary rounded-md shadow-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    );
  }

  /* ---------------- CHARTS RENDERER ---------------- */
  return (
    <div className="p-4 h-full w-full min-h-[240px] flex flex-col overflow-hidden">
      <div className="text-xs sm:text-sm font-bold mb-3 text-slate-700 uppercase tracking-tight">{widget.title}</div>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          {widget.type === "bar" ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey="value" fill={widget.config.color || "#3b82f6"} radius={[4, 4, 0, 0]}>
                {widget.config.showLabels && (
                  <LabelList dataKey="value" position="top" style={{ fontSize: 10, fontWeight: 600 }} />
                )}
              </Bar>
            </BarChart>
          ) : widget.type === "line" ? (
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Line
                type="monotone"
                dataKey="value"
                stroke={widget.config.color || "#3b82f6"}
                strokeWidth={3}
                dot={{ r: 4, fill: widget.config.color || "#3b82f6", strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          ) : widget.type === "area" ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={widget.config.color || "#3b82f6"} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={widget.config.color || "#3b82f6"} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Area
                type="monotone"
                dataKey="value"
                fill="url(#colorValue)"
                stroke={widget.config.color || "#3b82f6"}
                strokeWidth={2}
              />
            </AreaChart>
          ) : widget.type === "scatter" ? (
            <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} />
              <YAxis dataKey="value" tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={chartData} fill={widget.config.color || "#3b82f6"} />
            </ScatterChart>
          ) : widget.type === "pie" ? (
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="50%"
                outerRadius="80%"
                paddingAngle={5}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
                ))}
              </Pie>
              {widget.config.showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />}
              <Tooltip />
            </PieChart>
          ) : null}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

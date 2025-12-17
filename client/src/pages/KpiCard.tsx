import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";

type Props = {
  metric: string;
  aggregation: string;
  format?: "number" | "currency";
  decimals?: number;
  dateFilter: string;
};

export default function KpiCard({
  metric,
  format = "number",
  decimals = 2,
  dateFilter,
}: Props) {
  const { data, isLoading } = useQuery({
    queryKey: ["order-stats", dateFilter],
    queryFn: async () => {
      const res = await fetch(`/api/orders/stats?dateFilter=${dateFilter}`);
      if (!res.ok) throw new Error("Failed to load stats");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardContent className="p-4 text-muted-foreground">
          Loading...
        </CardContent>
      </Card>
    );
  }

  const value = data?.[metric] ?? 0;

  const formattedValue =
    format === "currency"
      ? `$${Number(value).toFixed(decimals)}`
      : Number(value).toFixed(decimals);

  return (
    <Card className="h-full">
      <CardContent className="p-4 flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">
          {metric.replace(/([A-Z])/g, " $1")}
        </span>
        <span className="text-2xl font-bold">{formattedValue}</span>
      </CardContent>
    </Card>
  );
}

import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export const KpiCard = (): JSX.Element => {
  return (
    <Card className="w-full border border-neutral-300 rounded-lg">
      <CardContent className="flex flex-col gap-2 p-4">
        <div className="text-xs font-normal text-[#495565] [font-family:'Open_Sans',Helvetica]">
          Total Revenue
        </div>
        <div className="text-lg font-semibold text-[#101727] [font-family:'Open_Sans',Helvetica]">
          $ 0.00
        </div>
      </CardContent>
    </Card>
  );
};

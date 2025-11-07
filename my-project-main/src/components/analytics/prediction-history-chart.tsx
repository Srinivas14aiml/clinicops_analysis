
"use client"

import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
} from "recharts";

interface PredictionDataChartProps {
    chronicCount: number;
    nonChronicCount: number;
}

export function PredictionHistoryChart({ chronicCount, nonChronicCount }: PredictionDataChartProps) {
    const data = [
        { name: 'Chronic', count: chronicCount, fill: 'hsl(var(--destructive))' },
        { name: 'Non-Chronic', count: nonChronicCount, fill: 'hsl(var(--secondary))' },
    ];
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            type="number"
            stroke="hsl(var(--muted-foreground))"
            allowDecimals={false}
          />
          <YAxis 
            type="category"
            dataKey="name"
            stroke="hsl(var(--muted-foreground))"
            width={80}
          />
          <Tooltip 
            cursor={{fill: "hsl(var(--muted))"}}
            contentStyle={{
                background: "hsl(var(--background))",
                borderColor: "hsl(var(--border))",
            }}
          />
          <Bar dataKey="count" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

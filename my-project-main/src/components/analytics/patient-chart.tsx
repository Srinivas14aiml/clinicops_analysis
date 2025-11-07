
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
import type { Patient } from "@/lib/types";

interface PatientChartProps {
    patients: Patient[];
}

export function PatientChart({ patients }: PatientChartProps) {
    const data = patients.map(p => ({
        name: p.name,
        visits: p.visitHistory.length,
    }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="name"
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            allowDecimals={false}
            stroke="hsl(var(--muted-foreground))"
             fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip 
            cursor={{fill: "hsl(var(--muted))"}}
            contentStyle={{
                background: "hsl(var(--background))",
                borderColor: "hsl(var(--border))",
            }}
          />
          <Legend />
          <Bar
            dataKey="visits"
            fill="hsl(var(--primary))"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

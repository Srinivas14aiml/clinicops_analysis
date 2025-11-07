
'use client';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { inventory as initialInventory } from "@/lib/data";
import { cn } from "@/lib/utils";
import { AddInventoryItemForm } from "@/components/inventory/add-inventory-item-form";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { UpdateInventoryItemForm } from "@/components/inventory/update-inventory-item-form";
import { differenceInDays, parseISO } from "date-fns";
import { useActionState, useEffect, useState } from "react";
import { addInventoryItem, updateInventoryItem, type AddInventoryItemState, type UpdateInventoryItemState } from "@/lib/actions";
import type { InventoryItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const CHART_COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

export const dynamic = 'force-dynamic';

export default function InventoryPage() {
    const { toast } = useToast();
    const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);

    const [addState, addFormAction, isAddPending] = useActionState<AddInventoryItemState | null, FormData>(addInventoryItem, null);
    const [updateState, updateFormAction, isUpdatePending] = useActionState<UpdateInventoryItemState | null, FormData>(updateInventoryItem, null);

    useEffect(() => {
        if (addState?.status === 'success' && addState.newItem) {
            toast({ title: "Success", description: addState.message });
            setInventory(prev => [addState.newItem!, ...prev]);
        } else if (addState?.status === 'error') {
            toast({ title: "Error", description: addState.message, variant: "destructive" });
        }
    }, [addState, toast]);

    useEffect(() => {
        if (updateState?.status === 'success' && updateState.updatedItem) {
            toast({ title: "Success", description: updateState.message });
            setInventory(prev => prev.map(item => item.id === updateState.updatedItem!.id ? updateState.updatedItem! : item));
        } else if (updateState?.status === 'error') {
            toast({ title: "Error", description: updateState.message, variant: "destructive" });
        }
    }, [updateState, toast]);

    const chartData = inventory.map(item => ({
      name: item.itemName,
      value: item.currentStock
  }));

  const getStatus = (item: typeof inventory[0]) => {
      const today = new Date();
      
      if (item.nextShipment) {
          const shipmentDate = parseISO(item.nextShipment);
          if (differenceInDays(shipmentDate, today) <= 7 && differenceInDays(shipmentDate, today) >= 0) {
              return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30">Shipment Due</Badge>;
          }
      }

      if (item.currentStock < item.reorderThreshold) {
          return <Badge variant="destructive">Low Stock</Badge>;
      }

      if (item.dailyConsumption > 0) {
          const daysUntilThreshold = (item.currentStock - item.reorderThreshold) / item.dailyConsumption;
          if (daysUntilThreshold <= 7) {
              return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30">Reorder Soon</Badge>
          }
      }
      
      return <Badge variant="secondary">In Stock</Badge>;
  }

  return (
    <div className="flex flex-col gap-6">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground">
                Supply Inventory
                </h1>
            </div>
            <AddInventoryItemForm formAction={addFormAction} state={addState} isPending={isAddPending} />
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3 flex flex-col gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Inventory Status</CardTitle>
                        <CardDescription>Current stock of vaccines and supplies.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item Name</TableHead>
                                    <TableHead className="text-center">Current Stock</TableHead>
                                    <TableHead className="text-center hidden sm:table-cell">Consumption/Day</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {inventory.map(item => {
                                    const statusBadge = getStatus(item);
                                    const isLowStock = item.currentStock < item.reorderThreshold;

                                    return (
                                        <TableRow key={item.id} className={cn(isLowStock && !item.nextShipment && "bg-destructive/10")}>
                                            <TableCell className="font-medium">{item.itemName}</TableCell>
                                            <TableCell className="text-center">{item.currentStock}</TableCell>
                                            <TableCell className="text-center hidden sm:table-cell">{item.dailyConsumption}</TableCell>
                                            <TableCell className="text-center">
                                                {statusBadge}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <UpdateInventoryItemForm 
                                                    item={item} 
                                                    formAction={updateFormAction}
                                                    state={updateState}
                                                    isPending={isUpdatePending}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

             <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Stock Distribution</CardTitle>
                    <CardDescription>A visual breakdown of inventory items.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    background: "hsl(var(--background))",
                                    borderColor: "hsl(var(--border))",
                                }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}

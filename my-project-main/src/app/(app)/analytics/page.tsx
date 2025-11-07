
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { appointments as allAppointments, inventory as allInventory, patients as allPatients, physicians } from "@/lib/data";
import { AlertTriangle, Calendar, Download, Users } from "lucide-react";
import { PatientChart } from "@/components/analytics/patient-chart";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/lib/types";
import { TodaysAppointments } from "@/components/analytics/todays-appointments";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AnalyticsPage() {
    const totalPatients = allPatients.length;
    const lowStockItems = allInventory.filter(i => i.currentStock < i.reorderThreshold);
    
    const today = new Date();
    today.setHours(0,0,0,0);

    const appointmentsToday = allAppointments.filter(a => {
        const apptDate = new Date(a.dateTime);
        return apptDate.toDateString() === today.toDateString() && a.status === 'Scheduled';
    });

    const handlePatientReportDownload = () => {
        const headers = ["ID", "Name", "Date of Birth", "Contact", "Active Conditions", "Total Visits"];
        const csvRows = [headers.join(',')];

        allPatients.forEach((patient: Patient) => {
            const row = [
                patient.id,
                `"${patient.name}"`,
                patient.dateOfBirth,
                patient.contact,
                `"${patient.activeConditions.join(', ')}"`,
                patient.visitHistory.length
            ];
            csvRows.push(row.join(','));
        });

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'patient_report.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const handleLowStockDownload = () => {
        const headers = ["Item Name", "Current Stock", "Reorder Threshold"];
        const csvRows = [headers.join(',')];

        lowStockItems.forEach((item) => {
            const row = [
                `"${item.itemName}"`,
                item.currentStock,
                item.reorderThreshold,
            ];
            csvRows.push(row.join(','));
        });

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'low_stock_report.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground">
          Analytics Dashboard
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPatients}</div>
            <p className="text-xs text-muted-foreground">Managed in the system</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appointments Today</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointmentsToday.length}</div>
            <p className="text-xs text-muted-foreground">Scheduled for today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems.length}</div>
            <p className="text-xs text-muted-foreground">Items needing reorder</p>
          </CardContent>
        </Card>
      </div>

        <TodaysAppointments appointments={appointmentsToday} physicians={physicians} />

       <Card className="col-span-1 lg:col-span-3">
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Patient Visit Analysis</CardTitle>
                <CardDescription>A summary of patient visit history.</CardDescription>
            </div>
            <Button onClick={handlePatientReportDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download Report
            </Button>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-4">
                <PatientChart patients={allPatients} />
            </div>
             <div className="space-y-4 rounded-lg bg-muted/50 p-4">
                <h3 className="text-lg font-semibold">Visit Summary</h3>
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                    <li>
                        <strong>Most Visited:</strong> Patients like Jane Smith and Mary Williams show higher engagement, which could be linked to chronic conditions requiring regular follow-ups.
                    </li>
                    <li>
                        <strong>Least Visited:</strong> Patients with fewer visits, like John Doe and Peter Jones, may be healthier or overdue for checkups.
                    </li>
                    <li>
                        <strong>Conditions vs. Visits:</strong> There is a correlation between the number of active conditions and the frequency of visits. Patients with chronic illnesses tend to have more appointments.
                    </li>
                     <li>
                        <strong>Recommendation:</strong> Consider outreach to patients with low visit counts for preventive care checkups.
                    </li>
                </ul>
            </div>
        </CardContent>
    </Card>

    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Low Stock Items</CardTitle>
                <CardDescription>Items that have fallen below their reorder threshold.</CardDescription>
            </div>
            <Button onClick={handleLowStockDownload} variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Download Report
            </Button>
        </CardHeader>
        <CardContent>
            {lowStockItems.length > 0 ? (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead className="text-center">Current Stock</TableHead>
                    <TableHead className="text-center">Reorder Threshold</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {lowStockItems.map(item => (
                    <TableRow key={item.id} className="bg-destructive/10">
                    <TableCell className="font-medium">{item.itemName}</TableCell>
                    <TableCell className="text-center">{item.currentStock}</TableCell>
                    <TableCell className="text-center">{item.reorderThreshold}</TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            ) : (
            <p className="text-muted-foreground text-center py-4">No items are currently low on stock.</p>
            )}
        </CardContent>
    </Card>
    </div>
  );
}

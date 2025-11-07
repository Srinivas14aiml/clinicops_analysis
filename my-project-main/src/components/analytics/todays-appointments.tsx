
'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { format } from 'date-fns';
import type { Appointment, Physician } from '@/lib/types';

interface TodaysAppointmentsProps {
  appointments: Appointment[];
  physicians: Physician[];
}

export function TodaysAppointments({ appointments, physicians }: TodaysAppointmentsProps) {
  const appointmentsByPhysician = physicians.map(physician => {
    const count = appointments.filter(a => a.physicianId === physician.id).length;
    return { name: physician.name, appointments: count };
  }).filter(p => p.appointments > 0);

  const handleDownload = () => {
    const headers = ["Patient", "Physician", "Time", "Status"];
    const csvRows = [headers.join(',')];

    appointments.forEach(appointment => {
      const physicianName = physicians.find(p => p.id === appointment.physicianId)?.name || 'N/A';
      const time = format(new Date(appointment.dateTime), "p");
      const row = [
        `"${appointment.patientName}"`,
        `"${physicianName}"`,
        time,
        appointment.status
      ];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'todays_appointments.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Today's Appointments</CardTitle>
          <CardDescription>A breakdown of appointments scheduled for today.</CardDescription>
        </div>
        <Button onClick={handleDownload} variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Download Today's Report
        </Button>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-lg font-semibold mb-4">Appointments by Physician</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={appointmentsByPhysician}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip
                contentStyle={{
                    background: "hsl(var(--background))",
                    borderColor: "hsl(var(--border))",
                }}
              />
              <Legend />
              <Bar dataKey="appointments" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="max-h-[350px] overflow-y-auto">
           <h3 className="text-lg font-semibold mb-4">Appointment List</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Physician</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map(appointment => (
                <TableRow key={appointment.id}>
                  <TableCell>{appointment.patientName}</TableCell>
                  <TableCell>{physicians.find(p => p.id === appointment.physicianId)?.name || 'N/A'}</TableCell>
                  <TableCell>{format(new Date(appointment.dateTime), "p")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}


"use client";

import { useState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { scheduleAppointment } from "@/lib/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DatePicker } from "../ui/date-picker";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Physician } from "@/lib/types";
import { Input } from "../ui/input";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" suppressHydrationWarning>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Schedule Appointment
    </Button>
  );
}

interface AppointmentFormProps {
    physicians: Physician[];
}

export function AppointmentForm({ physicians }: AppointmentFormProps) {
  const [date, setDate] = useState<Date | undefined>();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const handleAction = async (formData: FormData) => {
    const result = await scheduleAppointment(null, formData);
    
    toast({
      title: result.status === 'success' ? 'Success' : 'Error',
      description: result.message,
      variant: result.status === 'error' ? 'destructive' : 'default',
    });
    if (result.status === 'success') {
      setDate(undefined);
      formRef.current?.reset();
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>New Appointment</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={handleAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="patientName">Patient Name</Label>
            <Input id="patientName" name="patientName" placeholder="Enter patient name" required suppressHydrationWarning />
          </div>
          <div className="space-y-2">
            <Label htmlFor="physicianId">Physician</Label>
            <Select name="physicianId" required suppressHydrationWarning>
              <SelectTrigger id="physicianId">
                <SelectValue placeholder="Select a physician" />
              </SelectTrigger>
              <SelectContent>
                {physicians.map(physician => (
                  <SelectItem key={physician.id} value={physician.id}>{physician.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <DatePicker 
                date={date} 
                setDate={setDate} 
                disabled={(d) => d < new Date(new Date().setHours(0,0,0,0))}
            />
            <input type="hidden" name="date" value={date?.toISOString() ?? ''} />
          </div>
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}

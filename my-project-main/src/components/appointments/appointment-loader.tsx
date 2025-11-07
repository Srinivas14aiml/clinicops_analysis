
'use client';

import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Physician } from "@/lib/types";

const AppointmentForm = dynamic(
    () => import("@/components/appointments/appointment-form").then(mod => mod.AppointmentForm),
    { 
        ssr: false,
        loading: () => (
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        )
    }
);

interface AppointmentLoaderProps {
    physicians: Physician[];
}

export function AppointmentLoader({ physicians }: AppointmentLoaderProps) {
    return <AppointmentForm physicians={physicians} />;
}

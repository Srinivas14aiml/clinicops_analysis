import { notFound } from "next/navigation";
import Image from "next/image";
import { patients as allPatients, physicians as allPhysicians } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { User, Cake, Phone, List, Stethoscope } from "lucide-react";

export const dynamic = 'force-dynamic';

export default function PatientDetailPage({ params }: { params: { id: string } }) {
  const patient = allPatients.find((p) => p.id === params.id);
  
  if (!patient) {
    notFound();
  }

  const avatar = PlaceHolderImages.find(p => p.id === patient.avatarId);
  const sortedVisits = [...patient.visitHistory]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Avatar className="h-20 w-20 border-2 border-primary">
            {avatar && (
                 <Image
                    src={avatar.imageUrl}
                    alt={avatar.description}
                    width={80}
                    height={80}
                    data-ai-hint={avatar.imageHint}
                />
            )}
          <AvatarFallback className="text-2xl">{patient.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground">{patient.name}</h1>
            <p className="text-muted-foreground">Patient ID: {patient.id}</p>
        </div>
      </div>
      
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Patient Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-muted-foreground" />
                <span>{patient.name}</span>
            </div>
            <div className="flex items-center gap-3">
                <Cake className="h-5 w-5 text-muted-foreground" />
                <span>{patient.dateOfBirth}</span>
            </div>
            <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <span>{patient.contact}</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Active Conditions</CardTitle>
            </CardHeader>
            <CardContent>
                {patient.activeConditions.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {patient.activeConditions.map(condition => (
                            <Badge key={condition} variant="secondary" className="text-base py-1 px-3">{condition}</Badge>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground">No active conditions on record.</p>
                )}
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Visit History</CardTitle>
          <CardDescription>Showing the last 3 visits.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Reason for Visit</TableHead>
                <TableHead className="hidden md:table-cell">Physician</TableHead>
                <TableHead className="hidden lg:table-cell">Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedVisits.map((visit, index) => {
                const physician = allPhysicians.find(p => p.id === visit.physicianId);
                return (
                  <TableRow key={index}>
                    <TableCell>{visit.date}</TableCell>
                    <TableCell className="font-medium">{visit.reason}</TableCell>
                    <TableCell className="hidden md:table-cell">{physician?.name || 'N/A'}</TableCell>
                    <TableCell className="hidden lg:table-cell max-w-sm truncate">{visit.notes}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

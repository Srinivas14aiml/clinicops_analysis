
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFormStatus } from 'react-dom';
import { handleSymptomEvaluation, type SymptomEvaluationState } from '@/lib/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertTriangle, Bot, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { PredictionHistoryChart } from '@/components/analytics/prediction-history-chart';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" suppressHydrationWarning>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Evaluate Symptoms
    </Button>
  );
}

function PredictionResults({ state }: { state: SymptomEvaluationState }) {
  if (state.error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Evaluation Failed</AlertTitle>
        <AlertDescription>{state.error}</AlertDescription>
      </Alert>
    );
  }

  if (!state.data) {
    return null;
  }

  const { disease, isChronic, reasoning, department, availableDoctors } = state.data;
  const chronicCount = 9;
  const nonChronicCount = 11;


  return (
    <div className="space-y-6">
        <Card>
        <CardHeader className="flex flex-row items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Bot className="h-5 w-5" />
            </div>
            <div>
                <CardTitle>AI Evaluation Results</CardTitle>
                <CardDescription>Based on the information provided.</CardDescription>
            </div>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <p className="font-semibold text-muted-foreground">Chronic Condition Assessment</p>
                <Badge variant={isChronic ? 'destructive' : 'secondary'}>
                    {isChronic ? 'Yes, likely chronic' : 'No, likely not chronic'}
                </Badge>
            </div>
            
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Predicted Disease</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Available Doctor(s)</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell className="font-medium">{disease}</TableCell>
                        <TableCell>{department}</TableCell>
                        <TableCell>{availableDoctors}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>

            <div className="space-y-2">
                <p className="font-semibold text-muted-foreground">Reasoning</p>
                <p className="text-sm">{reasoning}</p>
            </div>
        </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Knowledge Base Distribution</CardTitle>
                <CardDescription>Breakdown of chronic vs. non-chronic diseases in the system.</CardDescription>
            </CardHeader>
            <CardContent>
                <PredictionHistoryChart chronicCount={chronicCount} nonChronicCount={nonChronicCount} />
            </CardContent>
        </Card>
    </div>
  );
}


export default function SymptomEvaluatorPage() {
  const [state, setState] = useState<SymptomEvaluationState>({});
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  const handleAction = async (formData: FormData) => {
    const result = await handleSymptomEvaluation({}, formData);
    setState(result);
    if (result.data) {
        router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-6">
        <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground">
                <Activity className="inline-block h-8 w-8 mr-2 text-primary" />
                Symptom Evaluator
            </h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Symptom Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <form ref={formRef} action={handleAction} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="patientName">Patient Name</Label>
                                <Input id="patientName" name="patientName" placeholder="e.g. Jane Doe" required suppressHydrationWarning />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="age">Age</Label>
                                <Input id="age" name="age" type="number" placeholder="e.g. 42" required suppressHydrationWarning />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="symptom1">Symptom 1</Label>
                            <Input id="symptom1" name="symptom1" placeholder="e.g. Fever" required suppressHydrationWarning />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="symptom2">Symptom 2</Label>
                            <Input id="symptom2" name="symptom2" placeholder="e.g. Cough" required suppressHydrationWarning />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="symptom3">Symptom 3</Label>
                            <Input id="symptom3" name="symptom3" placeholder="e.g. Headache" required suppressHydrationWarning />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="duration">Duration (in days)</Label>
                            <Input id="duration" name="duration" type="number" placeholder="e.g. 5" required suppressHydrationWarning />
                        </div>
                        <SubmitButton />
                    </form>
                </CardContent>
            </Card>

            <div className="lg:col-span-3 space-y-6">
                <PredictionResults state={state} />
            </div>
        </div>
    </div>
  );
}

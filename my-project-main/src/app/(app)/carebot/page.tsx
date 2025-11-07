
'use client';

import { useState, useRef, useEffect, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { askCareBot, type CareBotState } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertTriangle, Bot, Mic, Send } from 'lucide-react';
import { BarChart as BarChartIcon, PieChart as PieChartIcon, BarChart, PieChart, Bar, Pie, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const CHART_COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending} suppressHydrationWarning>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
      <span className="sr-only">Send</span>
    </Button>
  );
}

function ResultDisplay({ state }: { state: CareBotState }) {
  if (state.error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{state.error}</AlertDescription>
      </Alert>
    );
  }

  if (!state.data) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <Bot /> CareBot
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p>Hi! I'm your Agentic AI-powered clinical assistant. Ask me anything about your data, like "Which diseases have high urgency?"</p>
            </CardContent>
        </Card>
    );
  }

  const { answer, chartType, chartData } = state.data;

  const renderChart = () => {
    if (!chartType || !chartData) return null;

    let parsedData;
    try {
        parsedData = JSON.parse(chartData);
        if (!Array.isArray(parsedData) || parsedData.length === 0) return null;
    } catch (e) {
        console.error("Failed to parse chart data:", e);
        return null;
    }


    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={parsedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: 'hsl(var(--border))' }} />
              <Legend />
              <Bar dataKey="value" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={parsedData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {parsedData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: 'hsl(var(--border))' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );
        case 'table':
            if (parsedData.length === 0) return <p>No data available.</p>;
            const headers = parsedData.length > 0 ? Object.keys(parsedData[0]) : [];
            return (
                <Table>
                    <TableHeader>
                        <TableRow>
                            {headers.map(header => <TableHead key={header}>{header}</TableHead>)}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {parsedData.map((row: any, index: number) => (
                            <TableRow key={index}>
                                {headers.map(header => <TableCell key={header}>{String(row[header])}</TableCell>)}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            );
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot /> CareBot Response
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>{answer}</p>
        <div className="w-full">{renderChart()}</div>
      </CardContent>
    </Card>
  );
}

export default function CareBotPage() {
  const [state, formAction] = useActionState(askCareBot, {});
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if SpeechRecognition is available in the browser
    if (typeof window === 'undefined' || !('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
        console.warn("Speech recognition not supported in this browser.");
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    const recognition = recognitionRef.current;

    recognition.continuous = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        setIsListening(true);
    };

    recognition.onresult = (event: any) => {
        setQuery(event.results[0][0].transcript);
    };

    recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            alert("Voice input is blocked. Please enable microphone permissions in your browser settings.")
        }
    };
    
    recognition.onend = () => {
        setIsListening(false);
    };

    // Cleanup function to stop recognition if the component unmounts
    return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    };
  }, []);

  const handleVoiceInput = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
        alert('Speech recognition is not supported or has failed to initialize.');
        return;
    }

    if (isListening) {
        recognition.stop();
    } else {
        try {
            recognition.start();
        } catch (e) {
            console.error("Error starting speech recognition:", e);
            // It might already be started, so we try to stop it to reset.
            if (isListening) {
              recognition.stop();
            }
        }
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight text-foreground">CareBot</h1>
      </div>
      <div className="space-y-6">
        <Card>
          <CardContent className="p-4">
            <form action={formAction} className="flex items-center gap-2">
              <Input
                name="query"
                placeholder="e.g., 'Which diseases have high urgency?' or use the mic..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                required
                suppressHydrationWarning
              />
              <Button type="button" size="icon" variant={isListening ? "secondary" : "outline"} onClick={handleVoiceInput} suppressHydrationWarning>
                <Mic className="h-4 w-4" />
                <span className="sr-only">Use Voice</span>
              </Button>
              <SubmitButton />
            </form>
          </CardContent>
        </Card>
        
        <ResultDisplay state={state} />

      </div>
    </div>
  );
}


import { z } from 'zod';

export const SymptomEvaluationInputSchema = z.object({
  patientName: z.string().min(1, "Patient name is required.").describe("The patient's name."),
  age: z.coerce.number().min(1, "Age is required and must be a positive number.").describe("The patient's age."),
  symptom1: z.string().min(1, "Symptom 1 is required.").describe('The first symptom.'),
  symptom2: z.string().min(1, "Symptom 2 is required.").describe('The second symptom.'),
  symptom3: z.string().min(1, "Symptom 3 is required.").describe('The third symptom.'),
  duration: z.coerce.number().min(1, "Duration is required and must be a positive number.").describe('The duration of the symptoms in days.'),
});
export type SymptomEvaluationInput = z.infer<typeof SymptomEvaluationInputSchema>;

export const SymptomEvaluationOutputSchema = z.object({
  disease: z.string().describe('The predicted disease name.'),
  isChronic: z.boolean().describe('Whether the disease is predicted to be chronic.'),
  reasoning: z.string().describe('A brief explanation for the prediction.'),
  department: z.string().optional().describe('The recommended department.'),
  availableDoctors: z.string().optional().describe('The available doctors for the department.'),
});
export type SymptomEvaluationOutput = z.infer<typeof SymptomEvaluationOutputSchema>;

export const CareBotOutputSchema = z.object({
    answer: z.string().describe("A concise, one-line answer to the user's query."),
    chartType: z.enum(['bar', 'pie', 'table']).optional().describe("The suggested chart type for visualization."),
    chartData: z.string().optional().describe("The data for the chart, as a JSON string."),
});
export type CareBotOutput = z.infer<typeof CareBotOutputSchema>;

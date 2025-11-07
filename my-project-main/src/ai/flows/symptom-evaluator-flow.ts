
'use server';

/**
 * @fileOverview A symptom evaluation AI flow.
 *
 * - evaluateSymptoms - A function that handles the symptom evaluation process.
 */

import { ai } from '@/ai/genkit';
import {
  SymptomEvaluatorInput,
  SymptomEvaluatorInputSchema,
  SymptomEvaluatorOutput,
  SymptomEvaluatorOutputSchema,
} from '@/lib/schemas';
import { findDiseaseFromSymptoms } from './disease-chronicness-flow';
import { z } from 'zod';

export async function evaluateSymptoms(input: SymptomEvaluatorInput): Promise<SymptomEvaluatorOutput> {
  return symptomEvaluatorFlow(input);
}

const SymptomExtractorSchema = z.object({
  symptom1: z.string().describe('The most prominent symptom.'),
  symptom2: z.string().describe('The second most prominent symptom.'),
  symptom3: z.string().describe('The third most prominent symptom.'),
});


const symptomEvaluatorFlow = ai.defineFlow(
  {
    name: 'symptomEvaluatorFlow',
    inputSchema: SymptomEvaluatorInputSchema,
    outputSchema: SymptomEvaluatorOutputSchema,
  },
  async (input) => {

    const symptomExtractorPrompt = ai.definePrompt({
        name: 'symptomExtractor',
        input: { schema: z.string() },
        output: { schema: SymptomExtractorSchema },
        prompt: `Extract the three most distinct and medically relevant symptoms from the following text: '{{input}}'`,
        model: 'gemini-1.5-pro',
    });

    const { output: extractedSymptoms } = await symptomExtractorPrompt(input.symptoms);

    if (!extractedSymptoms) {
        throw new Error('Could not extract symptoms from the description.');
    }
    
    const { disease } = await findDiseaseFromSymptoms(extractedSymptoms);

    const evaluationPrompt = ai.definePrompt({
        name: 'symptomEvaluatorPrompt',
        input: { schema: z.object({ patientInfo: SymptomEvaluatorInputSchema, diagnosis: z.string() }) },
        output: { schema: SymptomEvaluatorOutputSchema },
        prompt: `You are an expert medical triage AI. You have been given a definitive diagnosis and patient information. Your job is to assess the severity and recommend a medical department.

        Patient Information:
        - Name: {{patientInfo.name}}
        - Age: {{patientInfo.age}}
        - Weight: {{patientInfo.weight}} kg
        - Height: {{patientInfo.height}} cm
        - Symptoms: {{patientInfo.symptoms}}
        - Symptom Duration: {{patientInfo.symptomDuration}}
        
        **Diagnosis: {{diagnosis}}**

        Based on this information and the given diagnosis, provide the following:
        1.  **diagnosis**: Use the exact diagnosis provided: '{{diagnosis}}'.
        2.  **severity**: Determine if the severity is Mild, Moderate, or Severe.
        3.  **recommendedDepartment**: Suggest the most appropriate medical department (e.g., General Practice, Cardiology, Emergency).`,
        model: 'gemini-1.5-pro',
    });

    const { output } = await evaluationPrompt({ patientInfo: input, diagnosis: disease });
    
    if (!output) {
      throw new Error("Failed to get evaluation from AI.");
    }
    
    return output;
  }
);

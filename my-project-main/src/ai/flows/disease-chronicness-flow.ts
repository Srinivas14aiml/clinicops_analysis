
'use server';

/**
 * @fileOverview A flow that predicts if a disease is chronic based on symptoms.
 *
 * - evaluateSymptoms - A function that handles the prediction.
 * - SymptomEvaluationInput - The input type for the evaluateSymptoms function.
 * - SymptomEvaluationOutput - The return type for the evaluateSymptoms function.
 */

import { ai } from '@/ai/genkit';
import { SymptomEvaluationInputSchema, SymptomEvaluationOutputSchema } from '@/lib/schemas';
import { z } from 'genkit';


export async function evaluateSymptoms(input: z.infer<typeof SymptomEvaluationInputSchema>): Promise<z.infer<typeof SymptomEvaluationOutputSchema>> {
  // This is a wrapper, we will just call the flow directly for simplicity in the UI
  const result = await diseaseChronicnessFlow(input);
  return result;
}

const trainingData = `
| Disease         | Symptoms                          | Duration (days) | Chronic | Department           | Available Doctor(s) |
| --------------- | --------------------------------- | --------------- | ------- | -------------------- | ------------------- |
| Flu             | Fever, Cough, Headache            | 3               | No      | General Medicine     | Dr. Asha, Dr. Mehul |
| Malaria         | Fever, Chills, Sweating           | 5               | No      | Infectious Diseases  | Dr. Rao             |
| COVID-19        | Cough, Fever, Shortness of breath | 7               | No      | Pulmonology          | Dr. Farhan          |
| Migraine        | Headache, Nausea, Sensitivity     | 2               | Yes     | Neurology            | Dr. Anjali          |
| Asthma          | Wheezing, SOB, Chest tightness    | 10              | Yes     | Pulmonology          | Dr. Farhan          |
| Pneumonia       | Cough, Chest pain, Fever          | 6               | No      | Pulmonology          | Dr. Farhan          |
| Heart Attack    | Chest pain, SOB, Sweating         | 1               | No      | Cardiology           | Dr. Kavita          |
| GERD            | Chest pain, Heartburn, Reflux     | 4               | Yes     | Gastroenterology     | Dr. Singh           |
| Appendicitis    | Abd. pain, Nausea, Fever          | 2               | No      | General Surgery      | Dr. Nidhi           |
| IBS             | Abd. pain, Diarrhea, Bloating     | 7               | Yes     | Gastroenterology     | Dr. Singh           |
| Food Poisoning  | Nausea, Vomiting, Diarrhea        | 1               | No      | General Medicine     | Dr. Mehul           |
| Dengue          | Fever, Joint pain, Rash           | 6               | No      | Infectious Diseases  | Dr. Rao             |
| Arthritis       | Joint pain, Stiffness, Swelling   | 10              | Yes     | Rheumatology         | Dr. Neha            |
| Measles         | Rash, Fever, Runny nose           | 6               | No      | Pediatrics / General | Dr. Asha            |
| Chickenpox      | Rash, Fever, Itching              | 7               | No      | Infectious Diseases  | Dr. Rao             |
| Anemia          | Fatigue, Weakness, Pale skin      | 10              | Yes     | Hematology           | Dr. Neha            |
| Depression      | Fatigue, Weight loss, Appetite    | 10              | Yes     | Psychiatry           | Dr. Iqbal           |
| Hyperthyroidism | Weight loss, Fast heartbeat       | 10              | Yes     | Endocrinology        | Dr. Anjali          |
| Tuberculosis    | Night sweats, Cough, Wt. loss     | 10              | Yes     | Pulmonology          | Dr. Farhan          |
| Strep throat    | Sore throat, Fever, Headache      | 3               | No      | ENT                  | Dr. Rajeev          |
`;

interface DiseaseData {
    disease: string;
    symptoms: string[];
    isChronic: boolean;
    department: string;
    doctors: string;
}

// Parse the markdown table into a usable data structure.
const diseaseDatabase: DiseaseData[] = trainingData
    .trim()
    .split('\n')
    .slice(2) // Skip header and separator
    .map(line => {
        const parts = line.split('|').map(s => s.trim());
        // Handle cases where symptoms might have different separators
        const symptoms = parts[2].toLowerCase().split(/, | /).map(s => s.trim());
        return {
            disease: parts[1],
            symptoms: symptoms,
            isChronic: parts[4].toLowerCase() === 'yes',
            department: parts[5],
            doctors: parts[6],
        };
    });


const FindDiseaseInputSchema = z.object({
  symptom1: z.string().describe('The first symptom.'),
  symptom2: z.string().describe('The second symptom.'),
  symptom3: z.string().describe('The third symptom.'),
});

const FindDiseaseOutputSchema = z.object({
  disease: z.string().describe('The predicted disease name.'),
  isChronic: z.boolean().describe('Whether the disease is predicted to be chronic.'),
  department: z.string().describe('The relevant medical department.'),
  availableDoctors: z.string().describe('The available doctors.'),
});

export const findDiseaseFromSymptoms = ai.defineTool(
    {
        name: 'findDiseaseFromSymptoms',
        description: 'Finds a disease from a list of symptoms based on a predefined knowledge base.',
        inputSchema: FindDiseaseInputSchema,
        outputSchema: FindDiseaseOutputSchema,
    },
    async (input) => {
        const inputSymptoms = [
            input.symptom1.toLowerCase(),
            input.symptom2.toLowerCase(),
            input.symptom3.toLowerCase()
        ].sort();

        // Find a disease that has at least 3 matching symptoms
        let bestMatch: DiseaseData | null = null;
        let highestMatchCount = 0;

        diseaseDatabase.forEach(data => {
            const matchCount = inputSymptoms.filter(s => data.symptoms.includes(s)).length;
            if (matchCount > highestMatchCount) {
                highestMatchCount = matchCount;
                bestMatch = data;
            }
        });

        if (bestMatch && highestMatchCount >= 2) { // Require at least 2 matching symptoms
            return {
                disease: bestMatch.disease,
                isChronic: bestMatch.isChronic,
                department: bestMatch.department,
                availableDoctors: bestMatch.doctors,
            };
        }

        return {
            disease: 'Unknown',
            isChronic: false,
            department: 'General Medicine',
            availableDoctors: 'See any available doctor',
        };
    }
);


const diseaseChronicnessFlow = ai.defineFlow(
  {
    name: 'diseaseChronicnessFlow',
    inputSchema: SymptomEvaluationInputSchema,
    outputSchema: SymptomEvaluationOutputSchema,
  },
  async (input) => {
    const { disease, isChronic, department, availableDoctors } = await findDiseaseFromSymptoms({
        symptom1: input.symptom1,
        symptom2: input.symptom2,
        symptom3: input.symptom3,
    });

    if (disease !== 'Unknown') {
        let finalIsChronic = isChronic;
        let reasoning = `The symptoms match '${disease}', which is known to be a ${isChronic ? 'chronic' : 'non-chronic'} condition.`;
        
        if (!isChronic && input.duration >= 10) {
            finalIsChronic = true;
            reasoning = `While the symptoms match '${disease}' (typically non-chronic), the long duration of ${input.duration} days suggests it may be developing into a chronic issue.`;
        } else if (isChronic && input.duration < 3) {
            reasoning = `The symptoms match '${disease}', which is a chronic condition. The current duration is short, but this condition is typically long-lasting.`
        }

        return {
            disease: disease,
            isChronic: finalIsChronic,
            reasoning: reasoning,
            department,
            availableDoctors,
        };
    }

    // Fallback if no exact symptom match is found
    const isChronicByDuration = input.duration >= 10;
    return {
        disease: 'Unknown',
        isChronic: isChronicByDuration,
        reasoning: `The symptoms did not match any known disease in our data. Based on the duration of ${input.duration} days, it has been classified as ${isChronicByDuration ? 'potentially chronic' : 'likely non-chronic'}.`,
        department: 'General Practice',
        availableDoctors: 'Further consultation needed',
    };
  }
);

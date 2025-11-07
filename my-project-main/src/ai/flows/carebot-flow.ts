
'use server';

import { ai } from '@/ai/genkit';
import { CareBotOutputSchema, type CareBotOutput } from '@/lib/schemas';
import { z } from 'zod';

const knowledgeBaseData = `
| Disease | Symptoms | Duration (days) | Chronic | Department | Available Doctor(s) | Urgency Level | Suggested Medication | Inventory Items Needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Flu | Fever, Cough, Headache | 3 | No | General Medicine | Dr. Asha, Dr. Mehul | Medium | Paracetamol, Cough Syrup | Paracetamol, Syrups |
| Malaria | Fever, Chills, Sweating | 5 | No | Infectious Diseases | Dr. Rao | High | Antimalarials | Antimalarial Drugs |
| COVID-19 | Cough, Fever, Shortness of breath | 7 | No | Pulmonology | Dr. Farhan | High | Antivirals, Oxygen support | Oxygen Cylinders, PPE Kits |
| Migraine | Headache, Nausea, Sensitivity | 2 | Yes | Neurology | Dr. Anjali | Low | Painkillers, Anti-nausea | Painkillers |
| Asthma | Wheezing, SOB, Chest tightness | 10 | Yes | Pulmonology | Dr. Farhan | High | Inhalers, Steroids | Inhalers, Steroid Medicines |
| Pneumonia | Cough, Chest pain, Fever | 6 | No | Pulmonology | Dr. Farhan | High | Antibiotics | Antibiotics |
| Heart Attack | Chest pain, SOB, Sweating | 1 | No | Cardiology | Dr. Kavita | Critical | Emergency cardiac care | Cardiac Monitors, Drugs |
| GERD | Chest pain, Heartburn, Reflux | 4 | Yes | Gastroenterology | Dr. Singh | Medium | Antacids | Antacids |
| Appendicitis | Abd. pain, Nausea, Fever | 2 | No | General Surgery | Dr. Nidhi | Critical | Surgery | Surgical Kits |
| IBS | Abd. pain, Diarrhea, Bloating | 7 | Yes | Gastroenterology | Dr. Singh | Medium | Antispasmodics | Medicines |
| Food Poisoning | Nausea, Vomiting, Diarrhea | 1 | No | General Medicine | Dr. Mehul | Medium | Rehydration therapy | IV Fluids |
| Dengue | Fever, Joint pain, Rash | 6 | No | Infectious Diseases | Dr. Rao | High | Supportive care | Platelet Packs |
| Arthritis | Joint pain, Stiffness, Swelling | 10 | Yes | Rheumatology | Dr. Neha | Medium | Anti-inflammatories | Painkillers, Anti-inflams |
| Measles | Rash, Fever, Runny nose | 6 | No | Pediatrics / General | Dr. Asha | Medium | Supportive care | Vaccines |
| Chickenpox | Rash, Fever, Itching | 7 | No | Infectious Diseases | Dr. Rao | Medium | Antihistamines | Antihistamines |
| Anemia | Fatigue, Weakness, Pale skin | 10 | Yes | Hematology | Dr. Neha | Medium | Iron supplements | Iron Supplements |
| Depression | Fatigue, Weight loss, Appetite | 10 | Yes | Psychiatry | Dr. Iqbal | Medium | Antidepressants | Medications |
| Hyperthyroidism | Weight loss, Fast heartbeat | 10 | Yes | Endocrinology | Dr. Anjali | Medium | Thyroid medications | Medications |
| Tuberculosis | Night sweats, Cough, Weight loss | 10 | Yes | Pulmonology | Dr. Farhan | High | Antibiotics (long term) | TB Drugs |
| Strep throat | Sore throat, Fever, Headache | 3 | No | ENT | Dr. Rajeev | Medium | Antibiotics | Antibiotics |
`;

interface DiseaseInfo {
    disease: string;
    symptoms: string;
    duration: string;
    chronic: string;
    department: string;
    doctors: string;
    urgency: string;
    medication: string;
    inventory: string;
}

const diseaseDatabase: DiseaseInfo[] = knowledgeBaseData
    .trim()
    .split('\n')
    .slice(2)
    .map(line => {
        const parts = line.split('|').map(s => s.trim());
        return {
            disease: parts[1],
            symptoms: parts[2],
            duration: parts[3],
            chronic: parts[4],
            department: parts[5],
            doctors: parts[6],
            urgency: parts[7],
            medication: parts[8],
            inventory: parts[9],
        };
    });

const findDiseasesByUrgency = (urgency: string) => {
    return diseaseDatabase
        .filter(d => d.urgency.toLowerCase() === urgency.toLowerCase())
        .map(d => ({ name: d.disease, value: 1 }));
};

const findChronicDiseases = () => {
    return diseaseDatabase
        .filter(d => d.chronic.toLowerCase() === 'yes')
        .map(d => ({
            Disease: d.disease,
            Department: d.department,
            Doctor: d.doctors,
            Medication: d.medication,
        }));
};

const findDoctorsBySymptoms = (symptoms: string[]) => {
    const lowerCaseSymptoms = symptoms.map(s => s.toLowerCase());
    return diseaseDatabase
        .filter(d => lowerCaseSymptoms.some(s => d.symptoms.toLowerCase().includes(s)))
        .map(d => ({
            Condition: d.disease,
            Department: d.department,
            Doctor: d.doctors,
            'Urgency Level': d.urgency,
        }));
};

const findDiseasesByDoctor = (doctorName: string) => {
    const diseases = diseaseDatabase
        .filter(d => d.doctors.toLowerCase().includes(doctorName.toLowerCase()));
    const total = diseases.length;
    if (total === 0) return [];
    return diseases.map(d => ({
        name: d.disease,
        value: Math.round((1 / total) * 100),
    }));
};

const checkInventory = (itemName: string) => {
    const mockInventoryLevels: { [key: string]: number } = {
        'antimalarial drugs': 70,
        'iv fluids': 50,
        'oxygen cylinders': 20,
        'paracetamol': 90,
        'platelet packs': 60,
        'antibiotics': 80,
    };
    const key = Object.keys(mockInventoryLevels).find(k => k.includes(itemName.toLowerCase()));
    return key ? [{ name: key, value: mockInventoryLevels[key] }] : [{ name: itemName, value: Math.floor(Math.random() * 80) + 20 }];
};

const getSymptomFrequency = () => {
    const symptomCounts: { [key: string]: number } = {};
    diseaseDatabase.forEach(d => {
        d.symptoms.split(', ').forEach(symptom => {
            symptomCounts[symptom] = (symptomCounts[symptom] || 0) + 1;
        });
    });
    return Object.entries(symptomCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, value]) => ({ name, value }));
};

const findDiseasesBySymptomWithUrgency = (symptom: string) => {
    return diseaseDatabase
        .filter(d => d.symptoms.toLowerCase().includes(symptom.toLowerCase()))
        .map(d => ({
            Disease: d.disease,
            Urgency: d.urgency,
            Chronic: d.chronic,
            Doctor: d.doctors,
        }));
};

const getAverageDiseaseDuration = () => {
    const durations = diseaseDatabase.map(d => parseInt(d.duration, 10));
    const average = durations.reduce((acc, d) => acc + d, 0) / durations.length;
    const distribution = [
        { name: '1-3 days', value: durations.filter(d => d >= 1 && d <= 3).length },
        { name: '4-6 days', value: durations.filter(d => d >= 4 && d <= 6).length },
        { name: '7-10 days', value: durations.filter(d => d >= 7 && d <= 10).length },
    ];
    return { average, distribution };
};

const getDepartmentLoad = () => {
    const departmentCounts: { [key: string]: number } = {};
    diseaseDatabase.forEach(d => {
        departmentCounts[d.department] = (departmentCounts[d.department] || 0) + 1;
    });
    return Object.entries(departmentCounts).map(([name, value]) => ({ name, value }));
};

const getTreatmentPlan = (disease: string) => {
    const d = diseaseDatabase.find(d => d.disease.toLowerCase() === disease.toLowerCase());
    if (!d) return undefined;
    return {
        Doctor: d.doctors,
        Department: d.department,
        Symptoms: d.symptoms,
        Medication: d.medication,
        Urgency: d.urgency,
        'Inventory Needed': d.inventory,
    };
};

const careBotFlow = ai.defineFlow(
    {
        name: 'careBotFlow',
        inputSchema: z.object({ query: z.string() }),
        outputSchema: CareBotOutputSchema,
    },
    async ({ query }) => {
        const lowerCaseQuery = query.toLowerCase();

        if (lowerCaseQuery.includes('urgency')) {
            const urgency = lowerCaseQuery.includes('high') ? 'high' : lowerCaseQuery.includes('critical') ? 'critical' : 'medium';
            const data = findDiseasesByUrgency(urgency);
            return {
                answer: `Here are the diseases currently classified as ${urgency} urgency.`,
                chartType: 'bar',
                chartData: JSON.stringify(data),
            };
        }

        if (lowerCaseQuery.includes('chronic')) {
            const data = findChronicDiseases();
            return {
                answer: 'These diseases are marked as chronic and require long-term care.',
                chartType: 'table',
                chartData: JSON.stringify(data),
            };
        }

        if (lowerCaseQuery.includes('treat') && (lowerCaseQuery.includes('abdominal pain') || lowerCaseQuery.includes('nausea'))) {
            const symptoms = ['abdominal pain', 'nausea'];
            const data = findDoctorsBySymptoms(symptoms);
            return {
                answer: `Based on symptoms (Abdominal pain, Nausea), potential conditions are: ${data.map(d => d.Condition).join(', ')}.`,
                chartType: 'table',
                chartData: JSON.stringify(data),
            };
        }
        
        if (lowerCaseQuery.includes('dr farhan') || lowerCaseQuery.includes('dr. farhan')) {
             const data = findDiseasesByDoctor('Dr. Farhan');
             return {
                answer: `Dr. Farhan (Pulmonology) is currently handling the following conditions:`,
                chartType: 'pie',
                chartData: JSON.stringify(data),
            };
        }

        if (lowerCaseQuery.includes('inventory') || lowerCaseQuery.includes('antimalarial drugs')) {
            const data = checkInventory('antimalarial drugs');
            return {
                answer: `Checking inventory for antimalarial drugs.`,
                chartType: 'bar',
                chartData: JSON.stringify(data),
            };
        }
        
        if (lowerCaseQuery.includes('frequently') && lowerCaseQuery.includes('symptoms')) {
            const data = getSymptomFrequency();
            return {
                answer: 'These are the most frequently reported symptoms across current patient data.',
                chartType: 'bar',
                chartData: JSON.stringify(data),
            }
        }

        if (lowerCaseQuery.includes('chest pain')) {
            const data = findDiseasesBySymptomWithUrgency('chest pain');
             return {
                answer: 'Chest pain can indicate several conditions. Here\'s a comparison by urgency level.',
                chartType: 'table',
                chartData: JSON.stringify(data),
            };
        }

        if (lowerCaseQuery.includes('average disease duration')) {
            const data = getAverageDiseaseDuration();
            return {
                answer: `The average duration of reported diseases is ~${data.average.toFixed(1)} days.`,
                chartType: 'bar',
                chartData: JSON.stringify(data.distribution),
            };
        }

        if (lowerCaseQuery.includes('department') && (lowerCaseQuery.includes('load') || lowerCaseQuery.includes('most patients'))) {
             const data = getDepartmentLoad();
             return {
                answer: 'Here is the breakdown of patient load by department.',
                chartType: 'bar',
                chartData: JSON.stringify(data),
            };
        }
        
        if (lowerCaseQuery.includes('treatment plan') && lowerCaseQuery.includes('dengue')) {
            const data = getTreatmentPlan('dengue');
            return {
                answer: `Dengue treatment involves supportive care. No specific antiviral exists, but monitoring is crucial.`,
                chartType: 'table',
                chartData: JSON.stringify(data ? [data] : []),
            };
        }

        return {
            answer: "I am sorry, I can't answer that question. Please try rephrasing or ask about diseases, doctors, inventory, or symptoms.",
            chartType: undefined,
            chartData: undefined
        };
    }
);

export async function handleCareBotQuery(input: { query: string }): Promise<CareBotOutput> {
    return careBotFlow(input);
}

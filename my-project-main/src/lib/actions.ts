
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { evaluateSymptoms } from '@/ai/flows/disease-chronicness-flow';
import { appointments, physicians, patients, inventory as initialInventory } from '@/lib/data';
import { SymptomEvaluationOutputSchema, SymptomEvaluationInputSchema, type CareBotOutput } from '@/lib/schemas';
import { handleCareBotQuery } from '@/ai/flows/carebot-flow';
import type { InventoryItem } from './types';
import { format } from 'date-fns';

// In a real app, you would use a database. For this demo, we'll use an in-memory array.
const inventory: InventoryItem[] = [...initialInventory];


const AppointmentSchema = z.object({
  patientName: z.string().min(1, 'Patient name is required.'),
  physicianId: z.string().min(1, 'Physician is required.'),
  date: z.coerce.date({ required_error: 'Date is required.' }),
});

type AppointmentState = {
  message: string;
  status: 'success' | 'error';
};

export async function scheduleAppointment(
  prevState: AppointmentState | null,
  formData: FormData
): Promise<AppointmentState> {
  const rawData = {
    patientName: formData.get('patientName'),
    physicianId: formData.get('physicianId'),
    date: formData.get('date'),
  };
  
  const validatedFields = AppointmentSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data. Please check your inputs.',
      status: 'error',
    };
  }

  const { patientName, physicianId, date } = validatedFields.data;
  
  let patient = patients.find(p => p.name.toLowerCase() === patientName.toLowerCase());

  if (!patient) {
      const newPatient = {
          id: `patient-${Date.now()}`,
          name: patientName,
          dateOfBirth: 'N/A',
          contact: 'N/A',
          avatarId: `patient-${Math.ceil(Math.random() * 4)}`,
          activeConditions: [],
          visitHistory: [],
      };
      patients.unshift(newPatient);
      patient = newPatient;
  }
  const patientId = patient.id;

  const physician = physicians.find(p => p.id === physicianId);
  if (!physician) {
    return { message: 'Physician not found.', status: 'error' };
  }


  // For demonstration, we'll just check for same-day appointments for a physician
  const conflict = appointments.find(
    (appt) =>
      appt.physicianId === physicianId &&
      new Date(appt.dateTime).toDateString() === date.toDateString() &&
      appt.status === 'Scheduled'
  );

  if (conflict) {
    return {
      message: `Dr. ${
        physicians.find(p => p.id === conflict.physicianId)?.name || 'Physician'
      } already has a scheduled appointment on this day. Please choose another date or physician.`,
      status: 'error',
    };
  }

  // In a real app, you would save this to your database
  const newAppointment = {
    id: `appt-${Date.now()}`,
    patientId: patientId,
    patientName,
    physicianId,
    dateTime: date.toISOString(),
    status: 'Scheduled' as const,
  };
  appointments.push(newAppointment);

  // Simulate sending an email to the doctor
  console.log(`---
Sending Email...
To: 23eg105e25@anurag.edu.in
Subject: Appointment Scheduled

Dear Dr. ${physician.name},
You have an appointment to treat patient ${patientName} on ${format(date, "PPP")} at ${format(date, "p")}.
---`);

  // Simulate sending a WhatsApp message
  console.log(`---
Sending WhatsApp Message...
To: 9133492725

Dear Dr. ${physician.name},
You have an appointment to treat patient ${patientName} on ${format(date, "PPP")} at ${format(date, "p")}.
---`);


  revalidatePath('/', 'layout');
  return {
    message: 'Appointment scheduled successfully!',
    status: 'success',
  };
}

const PatientRegistrationSchema = z.object({
    name: z.string().min(1, 'Name is required.'),
    dateOfBirth: z.string().min(1, 'Date of birth is required.'),
    contact: z.string().min(1, 'Contact is required.'),
});

export type PatientRegistrationState = {
    message: string;
    status: 'success' | 'error';
    errors?: {
        name?: string[];
        dateOfBirth?: string[];
        contact?: string[];
    }
};

export async function registerPatient(
    prevState: PatientRegistrationState | null,
    formData: FormData
): Promise<PatientRegistrationState> {
    const validatedFields = PatientRegistrationSchema.safeParse({
        name: formData.get('name'),
        dateOfBirth: formData.get('dateOfBirth'),
        contact: formData.get('contact'),
    });

    if (!validatedFields.success) {
        return {
            message: 'Invalid form data. Please check your inputs.',
            status: 'error',
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { name, dateOfBirth, contact } = validatedFields.data;

    const newPatient = {
        id: `patient-${Date.now()}`,
        name,
        dateOfBirth,
        contact,
        avatarId: `patient-${Math.ceil(Math.random() * 4)}`,
        activeConditions: [],
        visitHistory: [],
    };

    patients.unshift(newPatient);

    revalidatePath('/', 'layout');
    return {
        message: 'Patient registered successfully!',
        status: 'success',
    };
}


const InventoryItemSchema = z.object({
    itemName: z.string().min(1, 'Item name is required.'),
    currentStock: z.coerce.number().min(0, 'Stock must be a positive number.'),
    reorderThreshold: z.coerce.number().min(0, 'Threshold must be a positive number.'),
});

export type AddInventoryItemState = {
    message: string;
    status: 'success' | 'error';
    errors?: {
        itemName?: string[];
        currentStock?: string[];
        reorderThreshold?: string[];
    };
    newItem?: InventoryItem;
};

export async function addInventoryItem(
    prevState: AddInventoryItemState | null,
    formData: FormData
): Promise<AddInventoryItemState> {
    const validatedFields = InventoryItemSchema.safeParse({
        itemName: formData.get('itemName'),
        currentStock: formData.get('currentStock'),
        reorderThreshold: formData.get('reorderThreshold'),
    });

    if (!validatedFields.success) {
        return {
            message: 'Invalid form data.',
            status: 'error',
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { itemName, currentStock, reorderThreshold } = validatedFields.data;

    const newItem: InventoryItem = {
        id: `inv-${Date.now()}`,
        itemName,
        currentStock,
        reorderThreshold,
        dailyConsumption: 0,
    };
    
    // In a real app, this would be a database operation.
    inventory.unshift(newItem);

    revalidatePath('/inventory');
    return {
        message: `${itemName} added to inventory.`,
        status: 'success',
        newItem: newItem
    };
}


const UpdateInventoryItemSchema = z.object({
    itemId: z.string(),
    currentStock: z.coerce.number().min(0, 'Stock must be a non-negative number.'),
});

export type UpdateInventoryItemState = {
    message: string;
    status: 'success' | 'error';
    errors?: {
        currentStock?: string[];
    };
    updatedItem?: InventoryItem;
    itemId?: string;
};

export async function updateInventoryItem(
    prevState: UpdateInventoryItemState | null,
    formData: FormData
): Promise<UpdateInventoryItemState> {
    const validatedFields = UpdateInventoryItemSchema.safeParse({
        itemId: formData.get('itemId'),
        currentStock: formData.get('currentStock'),
    });

    if (!validatedFields.success) {
        return {
            message: 'Invalid form data.',
            status: 'error',
            errors: validatedFields.error.flatten().fieldErrors,
            itemId: formData.get('itemId') as string,
        };
    }

    const { itemId, currentStock } = validatedFields.data;

    const itemIndex = inventory.findIndex(item => item.id === itemId);

    if (itemIndex === -1) {
        return {
            message: 'Item not found.',
            status: 'error',
            itemId: itemId,
        };
    }

    inventory[itemIndex].currentStock = currentStock;

    revalidatePath('/inventory');
    return {
        message: 'Inventory stock updated successfully!',
        status: 'success',
        updatedItem: inventory[itemIndex],
        itemId: itemId,
    };
}

export type SymptomEvaluationState = {
  data?: z.infer<typeof SymptomEvaluationOutputSchema>;
  error?: string;
  fieldErrors?: any;
};


export async function handleSymptomEvaluation(
  prevState: SymptomEvaluationState,
  formData: FormData
): Promise<SymptomEvaluationState> {
    const rawData = Object.fromEntries(formData.entries());
    const validatedFields = SymptomEvaluationInputSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      error: 'Invalid form data. Please check your inputs.',
      fieldErrors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await evaluateSymptoms(validatedFields.data);
    
    revalidatePath('/symptom-evaluator');
    return { data: result };
  } catch (e: any) {
    console.error('[handleSymptomEvaluation Error]', e);
    return { error: e.message || 'An unknown error occurred during AI evaluation.' };
  }
}

export type CareBotState = {
    data?: CareBotOutput;
    error?: string;
    fieldErrors?: any;
};

export async function askCareBot(
    prevState: CareBotState,
    formData: FormData
): Promise<CareBotState> {
    const query = formData.get('query') as string;

    if (!query) {
        return {
            error: 'Query is required.',
        };
    }

    try {
        const result = await handleCareBotQuery({ query });
        revalidatePath('/carebot');
        return { data: result };
    } catch (e: any) {
        console.error('[askCareBot Error]', e);
        return { error: e.message || 'An unknown error occurred with CareBot.' };
    }
}

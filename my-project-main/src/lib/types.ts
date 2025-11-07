
export type Visit = {
  date: string;
  reason: string;
  notes: string;
  physicianId: string;
};

export type Patient = {
  id: string;
  name: string;
  dateOfBirth: string;
  contact: string;
  avatarId: string;
  activeConditions: string[];
  visitHistory: Visit[];
};

export type Physician = {
  id: string;
  name: string;
  specialty: string;
  avatarId: string;
  email: string;
};

export type Appointment = {
  id: string;
  patientId: string;
  patientName: string;
  physicianId: string;
  dateTime: string;
  status: 'Scheduled' | 'Completed' | 'Canceled';
};

export type FAQ = {
  id: string;
  category: string;
  question: string;
  answer: string;
};

export type InventoryItem = {
  id: string;
  itemName: string;
  currentStock: number;
  reorderThreshold: number;
  dailyConsumption: number;
  nextShipment?: string; // ISO date string
};

export type PredictionHistory = {
    id: string;
    patientName: string;
    age: number;
    symptoms: string;
    predictedDisease: string;
    isChronic: boolean;
    predictionDate: string; // ISO date string
};

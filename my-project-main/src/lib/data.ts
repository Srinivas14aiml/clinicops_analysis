
import type { Patient, Physician, Appointment, FAQ, InventoryItem, PredictionHistory } from './types';

export const physicians: Physician[] = [
  { id: 'physician-1', name: 'Dr. Evelyn Reed', specialty: 'General Practice', avatarId: 'physician-1', email: 'e.reed@clinicops.com' },
  { id: 'physician-2', name: 'Dr. Marcus Chen', specialty: 'Cardiology', avatarId: 'physician-2', email: 'm.chen@clinicops.com' },
  { id: 'physician-3', name: 'Dr. Asha', specialty: 'General Medicine', avatarId: 'physician-1', email: 'asha@clinicops.com'},
  { id: 'physician-4', name: 'Dr. Mehul', specialty: 'General Medicine', avatarId: 'physician-2', email: 'mehul@clinicops.com'},
  { id: 'physician-5', name: 'Dr. Rao', specialty: 'Infectious Diseases', avatarId: 'physician-1', email: 'rao@clinicops.com'},
  { id: 'physician-6', name: 'Dr. Farhan', specialty: 'Pulmonology', avatarId: 'physician-2', email: 'farhan@clinicops.com'},
  { id: 'physician-7', name: 'Dr. Anjali', specialty: 'Neurology', avatarId: 'physician-1', email: 'anjali@clinicops.com'},
  { id: 'physician-8', name: 'Dr. Kavita', specialty: 'Cardiology', avatarId: 'physician-2', email: 'kavita@clinicops.com'},
  { id: 'physician-9', name: 'Dr. Singh', specialty: 'Gastroenterology', avatarId: 'physician-1', email: 'singh@clinicops.com'},
  { id: 'physician-10', name: 'Dr. Nidhi', specialty: 'General Surgery', avatarId: 'physician-2', email: 'nidhi@clinicops.com'},
  { id: 'physician-11', name: 'Dr. Neha', specialty: 'Rheumatology', avatarId: 'physician-1', email: 'neha@clinicops.com'},
  { id: 'physician-12', name: 'Dr. Iqbal', specialty: 'Psychiatry', avatarId: 'physician-2', email: 'iqbal@clinicops.com'},
  { id: 'physician-13', name: 'Dr. Rajeev', specialty: 'ENT', avatarId: 'physician-1', email: 'rajeev@clinicops.com'},

];

export const patients: Patient[] = [
  {
    id: 'patient-1',
    name: 'John Doe',
    dateOfBirth: '1985-05-20',
    contact: 'john.doe@email.com',
    avatarId: 'patient-1',
    activeConditions: ['Hypertension'],
    visitHistory: [
      { date: '2023-11-10', reason: 'Annual Checkup', notes: 'Patient is in good health. Blood pressure is slightly elevated. Recommended lifestyle changes.', physicianId: 'physician-1' },
      { date: '2023-01-15', reason: 'Flu Shot', notes: 'Administered flu vaccine.', physicianId: 'physician-1' },
    ],
  },
  {
    id: 'patient-2',
    name: 'Jane Smith',
    dateOfBirth: '1992-08-12',
    contact: 'jane.smith@email.com',
    avatarId: 'patient-2',
    activeConditions: ['Diabetes Type 2'],
    visitHistory: [
      { date: '2024-01-05', reason: 'Diabetes Management', notes: 'Reviewed blood sugar logs. Adjusted medication.', physicianId: 'physician-2' },
      { date: '2023-07-22', reason: 'Consultation', notes: 'Patient reported symptoms of fatigue.', physicianId: 'physician-2' },
      { date: '2023-03-01', reason: 'Follow-up', notes: 'Monitoring progress on new diet plan.', physicianId: 'physician-2' },
    ],
  },
  {
    id: 'patient-3',
    name: 'Peter Jones',
    dateOfBirth: '1978-11-30',
    contact: 'peter.jones@email.com',
    avatarId: 'patient-3',
    activeConditions: [],
    visitHistory: [
        { date: '2024-02-20', reason: 'Annual Physical', notes: 'All vitals normal. Patient is healthy.', physicianId: 'physician-1'},
    ],
  },
    {
    id: 'patient-4',
    name: 'Mary Williams',
    dateOfBirth: '1965-03-15',
    contact: 'mary.w@email.com',
    avatarId: 'patient-4',
    activeConditions: ['Asthma', 'Allergies'],
    visitHistory: [
        { date: '2024-03-10', reason: 'Allergy Shot', notes: 'Administered allergy shot.', physicianId: 'physician-1'},
        { date: '2023-10-18', reason: 'Asthma Check-in', notes: 'Refilled inhaler prescription.', physicianId: 'physician-2'},
    ],
  },
];

const today = new Date();
const todayStr = today.toISOString().split('T')[0];

export const appointments: Appointment[] = [
  { id: 'appt-1', patientId: 'patient-1', patientName: 'John Doe', physicianId: 'physician-1', dateTime: `${todayStr}T10:00:00`, status: 'Scheduled' },
  { id: 'appt-2', patientId: 'patient-2', patientName: 'Jane Smith', physicianId: 'physician-2', dateTime: `${todayStr}T11:30:00`, status: 'Scheduled' },
  { id: 'appt-4', patientId: 'patient-4', patientName: 'Mary Williams', physicianId: 'physician-2', dateTime: `${todayStr}T13:00:00`, status: 'Scheduled' },
  { id: 'appt-5', patientId: 'patient-1', patientName: 'John Doe', physicianId: 'physician-3', dateTime: `${todayStr}T09:00:00`, status: 'Scheduled' },
  { id: 'appt-6', patientId: 'patient-3', patientName: 'Peter Jones', physicianId: 'physician-1', dateTime: `${todayStr}T14:30:00`, status: 'Scheduled' },
  { id: 'appt-3', patientId: 'patient-3', patientName: 'Peter Jones', physicianId: 'physician-1', dateTime: '2024-07-30T14:00:00', status: 'Completed' },
];

export const faqs: FAQ[] = [
    {
        id: 'faq-1',
        category: 'Vaccines',
        question: 'What are the recommended vaccines for adults?',
        answer: 'Recommended vaccines for adults include the annual flu shot, Tdap (tetanus, diphtheria, and whooping cough), and others based on age, health conditions, and lifestyle, such as shingles and pneumococcal vaccines.'
    },
    {
        id: 'faq-2',
        category: 'Vaccines',
        question: 'Where can I get a flu shot?',
        answer: 'Flu shots are available at our clinic during operating hours. You can schedule an appointment or walk in.'
    },
    {
        id: 'faq-3',
        category: 'Screening',
        question: 'How often should I get a health screening?',
        answer: 'General health screenings are recommended annually for most adults. Specific screenings (e.g., for cancer, cholesterol) depend on your age, risk factors, and family history. Please consult with your physician.'
    },
    {
        id: 'faq-4',
        category: 'Hours',
        question: 'What are your clinic hours?',
        answer: 'Our clinic is open Monday to Friday, from 9:00 AM to 5:00 PM. We are closed on weekends and public holidays.'
    }
];

const getFutureDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString();
}

export const inventory: InventoryItem[] = [
    { id: 'inv-1', itemName: 'Flu Shots', currentStock: 150, reorderThreshold: 50, dailyConsumption: 10 },
    { id: 'inv-2', itemName: 'COVID-19 Vaccines (Moderna)', currentStock: 80, reorderThreshold: 30, dailyConsumption: 5 },
    { id: 'inv-3', itemName: 'Tdap Vaccines', currentStock: 48, reorderThreshold: 50, dailyConsumption: 2, nextShipment: getFutureDate(5) },
    { id: 'inv-4', itemName: 'Surgical Masks', currentStock: 500, reorderThreshold: 200, dailyConsumption: 50, nextShipment: getFutureDate(12) },
    { id: 'inv-5', itemName: 'Hand Sanitizer (500ml)', currentStock: 110, reorderThreshold: 100, dailyConsumption: 10, nextShipment: getFutureDate(3) },
];


export const predictionHistory: PredictionHistory[] = [];

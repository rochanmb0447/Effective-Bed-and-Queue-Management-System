export type PriorityCategory = 'Emergency' | 'Senior Citizen' | 'Normal';

export type PatientStatus = 'Waiting' | 'In-Consultation' | 'Completed' | 'Admitted';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  address?: string;
  symptoms: string;
  department: string;
  priorityCategory: PriorityCategory;
  tokenNumber: string;
  status: PatientStatus;
  registerTime: string;
  doctorId?: string;
  doctorName?: string;
  estimatedWaitTime: number; // in minutes
  consultationNotes?: string;
  prescription?: string;
  admittedWard?: string;
  admittedBedId?: string;
  medicalHistory?: {
    date: string;
    diagnosis: string;
    doctor: string;
    prescription?: string;
    notes?: string;
  }[];
  appointments?: {
    date: string;
    department: string;
    doctor: string;
    status: 'Confirmed' | 'Rescheduled' | 'Pending';
  }[];
}

export type BedType = 'ICU' | 'General' | 'Emergency';
export type BedStatus = 'Available' | 'Occupied' | 'Under Maintenance';

export interface Bed {
  id: string;
  number: string;
  type: BedType;
  status: BedStatus;
  patientId?: string;
  patientName?: string;
  admissionTime?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  department: string;
  roomNumber: string;
  status: 'Active' | 'On Break' | 'In Consultation';
  currentPatientId?: string;
  todayPatientsCount: number;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  minStockLimit: number;
  location: string;
}

export type ActiveRole = 'landing' | 'login' | 'signup' | 'admin' | 'doctor' | 'patient' | 'pharmacy';

export type AdminTab = 'dashboard' | 'patients' | 'queue' | 'beds' | 'doctors' | 'inventory' | 'analytics' | 'ai' | 'settings';

export interface PrescriptionOrder {
  id: string;
  patientId: string;
  patientName: string;
  patientToken: string;
  doctorId: string;
  doctorName: string;
  medicines: { medicineId: string; name: string; quantity: number }[];
  status: 'Pending' | 'Packed' | 'Collected';
  prescriptionText: string;
  createdTime: string;
}


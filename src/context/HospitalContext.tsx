import React, { createContext, useContext, useState, useEffect } from 'react';
import { Patient, Doctor, Bed, Medicine, ActiveRole, PriorityCategory, PatientStatus, PrescriptionOrder } from '../types';

interface HospitalContextProps {
  patients: Patient[];
  doctors: Doctor[];
  beds: Bed[];
  medicines: Medicine[];
  prescriptionOrders: PrescriptionOrder[];
  activeRole: ActiveRole;
  selectedDoctorId: string;
  currentPatientSession: Patient | null;
  isLoggedIn: boolean;
  loggedInRole: ActiveRole | null;
  setIsLoggedIn: (val: boolean) => void;
  setLoggedInRole: (role: ActiveRole | null) => void;
  logout: () => void;
  setActiveRole: (role: ActiveRole) => void;
  setSelectedDoctorId: (id: string) => void;
  setCurrentPatientSession: (patient: Patient | null) => void;
  registerPatient: (patientData: Omit<Patient, 'id' | 'tokenNumber' | 'status' | 'registerTime' | 'estimatedWaitTime'>) => Patient;
  callNextPatient: (doctorId: string) => Patient | null;
  completeConsultation: (doctorId: string, notes: string, prescription: string, medicinesDeducted: { medicineId: string; quantity: number }[]) => void;
  admitPatientToBed: (patientId: string, bedId: string) => void;
  releasePatientFromBed: (bedId: string) => void;
  setBedMaintenance: (bedId: string, underMaintenance: boolean) => void;
  updateMedicineStock: (medicineId: string, newStock: number) => void;
  addMedicine: (medicine: Omit<Medicine, 'id'>) => void;
  addPrescriptionOrder: (orderData: Omit<PrescriptionOrder, 'id' | 'status' | 'createdTime'>) => void;
  packPrescriptionOrder: (orderId: string) => void;
  collectPrescriptionOrder: (orderId: string) => void;
  triggerEmergencySimulation: () => void;
  resetToDefault: () => void;
}


const HospitalContext = createContext<HospitalContextProps | undefined>(undefined);

// Static Seed Data for realistic demonstration
const INITIAL_DOCTORS: Doctor[] = [
  { id: 'doc-1', name: 'Dr. Sarah Jenkins', specialty: 'General Medicine', department: 'General OPD', roomNumber: 'Room 101', status: 'Active', todayPatientsCount: 14 },
  { id: 'doc-2', name: 'Dr. Robert Chen', specialty: 'Cardiology', department: 'Cardiology', roomNumber: 'Room 105', status: 'In Consultation', currentPatientId: 'p-3', todayPatientsCount: 9 },
  { id: 'doc-3', name: 'Dr. Alisha Patel', specialty: 'Pediatrics', department: 'Pediatrics', roomNumber: 'Room 102', status: 'Active', todayPatientsCount: 18 },
  { id: 'doc-4', name: 'Dr. Marcus Vance', specialty: 'Orthopedics', department: 'Orthopedics', roomNumber: 'Room 108', status: 'On Break', todayPatientsCount: 6 },
  { id: 'doc-5', name: 'Dr. Elena Rostova', specialty: 'Emergency Medicine', department: 'Emergency', roomNumber: 'ER Bay A', status: 'Active', todayPatientsCount: 22 },
  { id: 'doc-6', name: 'Dr. Nikhil Sharma', specialty: 'Internal Medicine', department: 'General OPD', roomNumber: 'Room 110', status: 'Active', todayPatientsCount: 11 },
];

const INITIAL_MEDICINES: Medicine[] = [
  { id: 'med-1', name: 'Paracetamol 500mg', category: 'Analgesics', stock: 450, unit: 'Tablets', minStockLimit: 100, location: 'Shelf A3' },
  { id: 'med-2', name: 'Amoxicillin 250mg', category: 'Antibiotics', stock: 45, unit: 'Capsules', minStockLimit: 80, location: 'Shelf B1' }, // Low stock alert
  { id: 'med-3', name: 'Ibuprofen 400mg', category: 'Anti-inflammatory', stock: 210, unit: 'Tablets', minStockLimit: 50, location: 'Shelf A4' },
  { id: 'med-4', name: 'Atorvastatin 20mg', category: 'Cardiovascular', stock: 120, unit: 'Tablets', minStockLimit: 40, location: 'Shelf C2' },
  { id: 'med-5', name: 'Metformin 500mg', category: 'Antidiabetics', stock: 30, unit: 'Tablets', minStockLimit: 75, location: 'Shelf C5' }, // Low stock alert
  { id: 'med-6', name: 'Albuterol Inhaler', category: 'Respiratory', stock: 15, unit: 'Inhalers', minStockLimit: 20, location: 'Inhaler Cabinet' }, // Low stock alert
  { id: 'med-7', name: 'Lisinopril 10mg', category: 'Cardiovascular', stock: 190, unit: 'Tablets', minStockLimit: 50, location: 'Shelf C3' },
];

const INITIAL_PRESCRIPTION_ORDERS: PrescriptionOrder[] = [
  {
    id: 'rx-1001',
    patientId: 'p-6',
    patientName: 'Clara Oswald',
    patientToken: 'EMG-101',
    doctorId: 'doc-5',
    doctorName: 'Dr. Elena Rostova',
    medicines: [
      { medicineId: 'med-2', name: 'Amoxicillin 250mg', quantity: 3 },
      { medicineId: 'med-1', name: 'Paracetamol 500mg', quantity: 5 },
    ],
    status: 'Packed',
    prescriptionText: 'Amoxicillin 250mg x3 daily, Paracetamol 500mg as needed.',
    createdTime: '2026-06-24T20:50:00-07:00'
  },
  {
    id: 'rx-1002',
    patientId: 'p-1',
    patientName: 'Eleanor Vance',
    patientToken: 'SNR-101',
    doctorId: 'doc-2',
    doctorName: 'Dr. Robert Chen',
    medicines: [
      { medicineId: 'med-7', name: 'Lisinopril 10mg', quantity: 1 },
    ],
    status: 'Pending',
    prescriptionText: 'Lisinopril 10mg once daily.',
    createdTime: '2026-06-24T21:55:00-07:00'
  },
];

const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'p-1',
    name: 'Eleanor Vance',
    age: 68,
    gender: 'Female',
    phone: '+1 (555) 234-5678',
    symptoms: 'Chest tightness, mild dyspnea on exertion',
    department: 'Cardiology',
    priorityCategory: 'Senior Citizen',
    tokenNumber: 'SNR-101',
    status: 'Waiting',
    registerTime: '2026-06-24T21:45:00-07:00',
    estimatedWaitTime: 12,
    medicalHistory: [
      { date: '2026-05-16', diagnosis: 'Hypertension', doctor: 'Dr. Robert Chen', prescription: 'Lisinopril 10mg', notes: 'Blood pressure stabilizing with medication.' },
      { date: '2025-11-09', diagnosis: 'Arthritis', doctor: 'Dr. Marcus Vance', prescription: 'Ibuprofen 400mg', notes: 'Follow-up in 2 months.' },
      { date: '2024-08-21', diagnosis: 'Seasonal flu', doctor: 'Dr. Sarah Jenkins', prescription: 'Paracetamol as needed', notes: 'Advised rest and hydration.' },
    ],
    appointments: [
      { date: '2026-06-27 10:30 AM', department: 'Cardiology', doctor: 'Dr. Robert Chen', status: 'Confirmed' },
      { date: '2026-07-02 02:00 PM', department: 'General OPD', doctor: 'Dr. Sarah Jenkins', status: 'Pending' },
    ],
  },
  {
    id: 'p-2',
    name: 'James Rodriguez',
    age: 42,
    gender: 'Male',
    phone: '+1 (555) 876-5432',
    symptoms: 'Severe abdominal pain, nausea, vomiting for 4 hours',
    department: 'Emergency',
    priorityCategory: 'Emergency',
    tokenNumber: 'EMG-102',
    status: 'Waiting',
    registerTime: '2026-06-24T22:15:00-07:00',
    estimatedWaitTime: 4,
  },
  {
    id: 'p-3',
    name: 'Sophia Miller',
    age: 35,
    gender: 'Female',
    phone: '+1 (555) 456-7890',
    symptoms: 'Palpitations, dizziness for 2 days',
    department: 'Cardiology',
    priorityCategory: 'Normal',
    tokenNumber: 'OPD-103',
    status: 'In-Consultation',
    registerTime: '2026-06-24T21:10:00-07:00',
    doctorId: 'doc-2',
    doctorName: 'Dr. Robert Chen',
    estimatedWaitTime: 0,
    medicalHistory: [
      { date: '2025-12-12', diagnosis: 'Anxiety', doctor: 'Dr. Sarah Jenkins', prescription: 'Lifestyle changes', notes: 'Routine monitoring.' },
      { date: '2024-03-02', diagnosis: 'Bronchitis', doctor: 'Dr. Elena Rostova', prescription: 'Albuterol inhaler', notes: 'Complete 7-day course.' },
    ],
    appointments: [
      { date: '2026-07-05 09:00 AM', department: 'Cardiology', doctor: 'Dr. Robert Chen', status: 'Pending' },
    ],
  },
  {
    id: 'p-4',
    name: 'Lucas Thompson',
    age: 7,
    gender: 'Male',
    phone: '+1 (555) 789-0123',
    symptoms: 'High fever (103F), sore throat, skin rash',
    department: 'Pediatrics',
    priorityCategory: 'Normal',
    tokenNumber: 'OPD-104',
    status: 'Waiting',
    registerTime: '2026-06-24T22:20:00-07:00',
    estimatedWaitTime: 25,
  },
  {
    id: 'p-5',
    name: 'Robert Garcia',
    age: 51,
    gender: 'Male',
    phone: '+1 (555) 345-6789',
    symptoms: 'Chronic shoulder joint pain after lifting heavy box',
    department: 'Orthopedics',
    priorityCategory: 'Normal',
    tokenNumber: 'OPD-105',
    status: 'Waiting',
    registerTime: '2026-06-24T22:25:00-07:00',
    estimatedWaitTime: 35,
  },
  {
    id: 'p-6',
    name: 'Clara Oswald',
    age: 29,
    gender: 'Female',
    phone: '+1 (555) 123-9876',
    symptoms: 'Deep laceration on forearm, active bleeding controlled',
    department: 'Emergency',
    priorityCategory: 'Emergency',
    tokenNumber: 'EMG-101',
    status: 'Admitted',
    registerTime: '2026-06-24T19:30:00-07:00',
    estimatedWaitTime: 0,
    admittedWard: 'Emergency Ward',
    admittedBedId: 'bed-emg-301',
    consultationNotes: 'Laceration cleaned and sutured (12 stitches). Admitted for 12 hours observation and IV antibiotics.',
    prescription: 'Amoxicillin 250mg x3 daily, Paracetamol 500mg as needed for pain.',
    medicalHistory: [
      { date: '2026-05-20', diagnosis: 'Deep cut repair', doctor: 'Dr. Sarah Jenkins', prescription: 'Wound dressing', notes: 'Follow-up in 3 days.' },
    ],
    appointments: [
      { date: '2026-06-27 01:00 PM', department: 'Emergency', doctor: 'Dr. Elena Rostova', status: 'Confirmed' },
    ],
  },
  {
    id: 'p-7',
    name: 'William Hudson',
    age: 74,
    gender: 'Male',
    phone: '+1 (555) 901-2345',
    symptoms: 'Chronic heart failure flareup, peripheral edema',
    department: 'Cardiology',
    priorityCategory: 'Senior Citizen',
    tokenNumber: 'SNR-100',
    status: 'Admitted',
    registerTime: '2026-06-24T18:00:00-07:00',
    estimatedWaitTime: 0,
    admittedWard: 'ICU Ward',
    admittedBedId: 'bed-icu-101',
    consultationNotes: 'Admitted due to fluid overload secondary to CHF. Initiated on IV Furosemide monitoring electrolytes hourly.',
    prescription: 'Lisinopril 10mg once daily, Potassium Chloride 20mEq once daily.',
  },
  {
    id: 'p-8',
    name: 'Emily Watson',
    age: 32,
    gender: 'Female',
    phone: '+1 (555) 890-1234',
    symptoms: 'Acute migraine with aura, unresponsive to home meds',
    department: 'General OPD',
    priorityCategory: 'Normal',
    tokenNumber: 'OPD-101',
    status: 'Completed',
    registerTime: '2026-06-24T20:00:00-07:00',
    doctorId: 'doc-1',
    doctorName: 'Dr. Sarah Jenkins',
    estimatedWaitTime: 0,
    consultationNotes: 'Migraine attack with visual symptoms. Administered subcutaneous triptan. Patient rested in dark room for 1 hour. Symptoms fully resolved.',
    prescription: 'Ibuprofen 400mg tablets as needed.',
  },
  {
    id: 'p-9',
    name: 'Mia Carter',
    age: 26,
    gender: 'Female',
    phone: '+1 (555) 321-7654',
    symptoms: 'Recurring abdominal cramps and nausea',
    department: 'General OPD',
    priorityCategory: 'Normal',
    tokenNumber: 'OPD-106',
    status: 'Waiting',
    registerTime: '2026-06-24T22:30:00-07:00',
    estimatedWaitTime: 28,
  },
  {
    id: 'p-10',
    name: 'Henry Walker',
    age: 62,
    gender: 'Male',
    phone: '+1 (555) 432-1098',
    symptoms: 'Weakness, fatigue, and dizziness when standing',
    department: 'General OPD',
    priorityCategory: 'Senior Citizen',
    tokenNumber: 'SNR-102',
    status: 'Waiting',
    registerTime: '2026-06-24T22:35:00-07:00',
    estimatedWaitTime: 8,
    appointments: [
      { date: '2026-06-27 11:15 AM', department: 'General OPD', doctor: 'Dr. Nikhil Sharma', status: 'Confirmed' },
    ],
  }
];

const createInitialBeds = (): Bed[] => {
  const beds: Bed[] = [];
  
  // ICU Beds (6 beds)
  for (let i = 1; i <= 6; i++) {
    beds.push({
      id: `bed-icu-10${i}`,
      number: `ICU-10${i}`,
      type: 'ICU',
      status: i === 1 ? 'Occupied' : i === 3 ? 'Under Maintenance' : 'Available',
      patientId: i === 1 ? 'p-7' : undefined,
      patientName: i === 1 ? 'William Hudson' : undefined,
      admissionTime: i === 1 ? '2026-06-24T18:30:00-07:00' : undefined,
    });
  }

  // General Beds (12 beds)
  for (let i = 1; i <= 12; i++) {
    const num = i < 10 ? `20${i}` : `21${i}`;
    beds.push({
      id: `bed-gen-${num}`,
      number: `GEN-${num}`,
      type: 'General',
      status: i === 3 ? 'Occupied' : 'Available',
      patientId: i === 3 ? 'p-x1' : undefined, // Stubbed occupant for realistic view
      patientName: i === 3 ? 'Diana Ross' : undefined,
      admissionTime: i === 3 ? '2026-06-24T14:15:00-07:00' : undefined,
    });
  }

  // Emergency Beds (8 beds)
  for (let i = 1; i <= 8; i++) {
    beds.push({
      id: `bed-emg-30${i}`,
      number: `EMG-30${i}`,
      type: 'Emergency',
      status: i === 1 ? 'Occupied' : i === 4 ? 'Occupied' : 'Available',
      patientId: i === 1 ? 'p-6' : i === 4 ? 'p-x2' : undefined,
      patientName: i === 1 ? 'Clara Oswald' : i === 4 ? 'John Smith' : undefined,
      admissionTime: i === 1 ? '2026-06-24T19:45:00-07:00' : i === 4 ? '2026-06-24T21:00:00-07:00' : undefined,
    });
  }

  return beds;
};

export const HospitalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>(() => {
    const stored = localStorage.getItem('hospital_patients');
    return stored ? JSON.parse(stored) : INITIAL_PATIENTS;
  });

  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    const stored = localStorage.getItem('hospital_doctors');
    return stored ? JSON.parse(stored) : INITIAL_DOCTORS;
  });

  const [beds, setBeds] = useState<Bed[]>(() => {
    const stored = localStorage.getItem('hospital_beds');
    return stored ? JSON.parse(stored) : createInitialBeds();
  });

  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    const stored = localStorage.getItem('hospital_medicines');
    return stored ? JSON.parse(stored) : INITIAL_MEDICINES;
  });

  const [activeRole, setActiveRoleState] = useState<ActiveRole>(() => {
    const stored = localStorage.getItem('hospital_active_role');
    return (stored as ActiveRole) || 'landing';
  });

  const [isLoggedIn, setIsLoggedInState] = useState<boolean>(() => {
    const stored = localStorage.getItem('hospital_is_logged_in');
    return stored === 'true';
  });

  const [loggedInRole, setLoggedInRoleState] = useState<ActiveRole | null>(() => {
    const stored = localStorage.getItem('hospital_logged_in_role');
    return (stored as ActiveRole | null) || null;
  });

  const setIsLoggedIn = (val: boolean) => {
    setIsLoggedInState(val);
    localStorage.setItem('hospital_is_logged_in', val ? 'true' : 'false');
  };

  const setLoggedInRole = (role: ActiveRole | null) => {
    setLoggedInRoleState(role);
    if (role) {
      localStorage.setItem('hospital_logged_in_role', role);
    } else {
      localStorage.removeItem('hospital_logged_in_role');
    }
  };

  const logout = () => {
    setIsLoggedInState(false);
    setLoggedInRoleState(null);
    localStorage.setItem('hospital_is_logged_in', 'false');
    localStorage.removeItem('hospital_logged_in_role');
    localStorage.removeItem('hospital_patient_session');
    setCurrentPatientSessionState(null);
    setActiveRoleState('landing');
  };

  const [selectedDoctorId, setSelectedDoctorIdState] = useState<string>(() => {
    const stored = localStorage.getItem('hospital_selected_doctor');
    return stored || 'doc-1';
  });

  const [currentPatientSession, setCurrentPatientSessionState] = useState<Patient | null>(() => {
    const stored = localStorage.getItem('hospital_patient_session');
    return stored ? JSON.parse(stored) : null;
  });

  const [prescriptionOrders, setPrescriptionOrders] = useState<PrescriptionOrder[]>(() => {
    const stored = localStorage.getItem('hospital_prescription_orders');
    return stored ? JSON.parse(stored) : [];
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('hospital_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('hospital_doctors', JSON.stringify(doctors));
  }, [doctors]);

  useEffect(() => {
    localStorage.setItem('hospital_beds', JSON.stringify(beds));
  }, [beds]);

  useEffect(() => {
    localStorage.setItem('hospital_medicines', JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    localStorage.setItem('hospital_prescription_orders', JSON.stringify(prescriptionOrders));
  }, [prescriptionOrders]);

  const setActiveRole = (role: ActiveRole) => {

    setActiveRoleState(role);
    localStorage.setItem('hospital_active_role', role);
  };

  const setSelectedDoctorId = (id: string) => {
    setSelectedDoctorIdState(id);
    localStorage.setItem('hospital_selected_doctor', id);
  };

  const setCurrentPatientSession = (patient: Patient | null) => {
    setCurrentPatientSessionState(patient);
    if (patient) {
      localStorage.setItem('hospital_patient_session', JSON.stringify(patient));
    } else {
      localStorage.removeItem('hospital_patient_session');
    }
  };

  // Helper for automatic bed allocation based on priority
  const autoAllocateBed = (patientId: string, currentPatients: Patient[], currentBeds: Bed[]): { updatedPatients: Patient[], updatedBeds: Bed[] } => {
    let pts = [...currentPatients];
    let bds = [...currentBeds];
    const patientIndex = pts.findIndex(p => p.id === patientId);
    if (patientIndex === -1) return { updatedPatients: pts, updatedBeds: bds };
    const patient = pts[patientIndex];

    // If already has a bed, do nothing
    if (patient.admittedBedId) return { updatedPatients: pts, updatedBeds: bds };

    let allocatedBed: Bed | null = null;

    if (patient.priorityCategory === 'Emergency') {
      // 1. Try to find an available Emergency bed first, then ICU bed
      let bed = bds.find(b => b.type === 'Emergency' && b.status === 'Available') ||
                 bds.find(b => b.type === 'ICU' && b.status === 'Available');
      
      if (bed) {
        allocatedBed = bed;
      } else {
        // 2. All Emergency and ICU beds are occupied. We look for a "Normal" (medium level) patient in an Emergency or ICU bed to remove/displace.
        let displaceableBed = bds.find(b => {
          if ((b.type === 'Emergency' || b.type === 'ICU') && b.status === 'Occupied' && b.patientId) {
            const occPatient = pts.find(p => p.id === b.patientId);
            return occPatient && occPatient.priorityCategory === 'Normal';
          }
          return false;
        });

        // If no Normal patient found, look for a Senior Citizen patient to displace
        if (!displaceableBed) {
          displaceableBed = bds.find(b => {
            if ((b.type === 'Emergency' || b.type === 'ICU') && b.status === 'Occupied' && b.patientId) {
              const occPatient = pts.find(p => p.id === b.patientId);
              return occPatient && occPatient.priorityCategory === 'Senior Citizen';
            }
            return false;
          });
        }

        if (displaceableBed && displaceableBed.patientId) {
          const displacedPatientId = displaceableBed.patientId;
          const displacedPatient = pts.find(p => p.id === displacedPatientId);
          
          // Try to find a General bed for the displaced patient
          const generalBed = bds.find(b => b.type === 'General' && b.status === 'Available');
          
          if (generalBed) {
            // Transfer displaced patient to General bed
            bds = bds.map(b => b.id === generalBed.id ? {
              ...b,
              status: 'Occupied',
              patientId: displacedPatientId,
              patientName: displacedPatient?.name,
              admissionTime: new Date().toISOString()
            } : b);
            
            pts = pts.map(p => p.id === displacedPatientId ? {
              ...p,
              admittedWard: 'General Ward',
              admittedBedId: generalBed.id
            } : p);
          } else {
            // No General bed available. Evict/release the displaced patient's bed assignment
            pts = pts.map(p => p.id === displacedPatientId ? {
              ...p,
              admittedWard: undefined,
              admittedBedId: undefined
            } : p);
          }

          // Mark the displaceable bed as temporarily available so we can allocate it
          displaceableBed.status = 'Available';
          displaceableBed.patientId = undefined;
          displaceableBed.patientName = undefined;
          displaceableBed.admissionTime = undefined;

          bds = bds.map(b => b.id === displaceableBed!.id ? {
            ...b,
            status: 'Available',
            patientId: undefined,
            patientName: undefined,
            admissionTime: undefined
          } : b);

          allocatedBed = displaceableBed;
        }
      }
    }

    // If patient is Senior Citizen (age >= 60 or Senior Citizen category)
    if (!allocatedBed && (patient.priorityCategory === 'Senior Citizen' || patient.age >= 60)) {
      // Try to find General bed first, then any available bed
      allocatedBed = bds.find(b => b.type === 'General' && b.status === 'Available') ||
                     bds.find(b => b.status === 'Available');
    }

    // If patient is Normal or if above failed, try to allocate General bed or any available bed
    if (!allocatedBed) {
      allocatedBed = bds.find(b => b.type === 'General' && b.status === 'Available') ||
                     bds.find(b => b.status === 'Available');
    }

    if (allocatedBed) {
      const finalBedId = allocatedBed.id;
      const finalBedType = allocatedBed.type;

      bds = bds.map(b => b.id === finalBedId ? {
        ...b,
        status: 'Occupied',
        patientId: patient.id,
        patientName: patient.name,
        admissionTime: new Date().toISOString()
      } : b);

      pts = pts.map(p => p.id === patient.id ? {
        ...p,
        admittedWard: `${finalBedType} Ward`,
        admittedBedId: finalBedId
      } : p);
    }

    return { updatedPatients: pts, updatedBeds: bds };
  };

  // Register a patient and calculate their queue and estimated wait time
  const registerPatient = (patientData: Omit<Patient, 'id' | 'tokenNumber' | 'status' | 'registerTime' | 'estimatedWaitTime'>) => {
    const id = `p-${Date.now()}`;
    const registerTime = new Date().toISOString();
    
    // Generate Token Number based on priority category
    let prefix = 'OPD';
    if (patientData.priorityCategory === 'Emergency') prefix = 'EMG';
    if (patientData.priorityCategory === 'Senior Citizen') prefix = 'SNR';
    
    const categoryCount = patients.filter(p => p.priorityCategory === patientData.priorityCategory).length + 100;
    const tokenNumber = `${prefix}-${categoryCount}`;

    // Estimated waiting time algorithm based on department queue length & priority
    const deptWaiting = patients.filter(p => p.department === patientData.department && p.status === 'Waiting');
    let estimatedWaitTime = 15 + deptWaiting.length * 10;
    
    if (patientData.priorityCategory === 'Emergency') {
      estimatedWaitTime = 2; // Emergencies prioritized instantly
    } else if (patientData.priorityCategory === 'Senior Citizen' || patientData.age >= 60) {
      estimatedWaitTime = Math.max(5, estimatedWaitTime - 15); // Seniors wait less
    }

    const newPatient: Patient = {
      ...patientData,
      id,
      tokenNumber,
      status: 'Waiting',
      registerTime,
      estimatedWaitTime,
    };

    // Auto-allocate bed immediately on registration
    const allocation = autoAllocateBed(id, [...patients, newPatient], beds);
    const finalPatient = allocation.updatedPatients.find(p => p.id === id) || newPatient;
    
    setPatients(allocation.updatedPatients);
    setBeds(allocation.updatedBeds);

    // If active role is patient, log them in as this patient session
    if (activeRole === 'patient' || activeRole === 'signup') {
      setCurrentPatientSession(finalPatient);
      setActiveRole('patient');
    }

    return finalPatient;
  };


  // Doctor calls next patient from their OPD queue
  const callNextPatient = (doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor) return null;

    // First, complete the doctor's current active consultation if any
    const activePatient = patients.find(p => p.doctorId === doctorId && p.status === 'In-Consultation');
    if (activePatient) {
      setPatients(prev => prev.map(p => p.id === activePatient.id ? { ...p, status: 'Completed' } : p));
    }

    // Now, find the next 'Waiting' patient in this doctor's department or specialty
    // Queue priority: Emergency > Senior Citizen > Normal, then sorted by registerTime
    const waitingPatients = patients
      .filter(p => p.status === 'Waiting' && (p.department === doctor.department || (doctor.department === 'General OPD' && p.department !== 'Emergency')))
      .sort((a, b) => {
        const priorityScore = { 'Emergency': 3, 'Senior Citizen': 2, 'Normal': 1 };
        const scoreA = priorityScore[a.priorityCategory] || 0;
        const scoreB = priorityScore[b.priorityCategory] || 0;
        
        if (scoreA !== scoreB) {
          return scoreB - scoreA; // Higher score first
        }
        return new Date(a.registerTime).getTime() - new Date(b.registerTime).getTime(); // Earliest first
      });

    if (waitingPatients.length === 0) {
      // No patients waiting, set doctor to active/available
      setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, status: 'Active', currentPatientId: undefined } : d));
      return null;
    }

    const nextPatient = waitingPatients[0];

    // Update patient status to 'In-Consultation'
    setPatients(prev => prev.map(p => p.id === nextPatient.id ? {
      ...p,
      status: 'In-Consultation',
      doctorId: doctor.id,
      doctorName: doctor.name,
      estimatedWaitTime: 0
    } : p));

    // Update doctor state
    setDoctors(prev => prev.map(d => d.id === doctorId ? {
      ...d,
      status: 'In Consultation',
      currentPatientId: nextPatient.id,
      todayPatientsCount: d.todayPatientsCount + 1
    } : d));

    // Update active patient session if this patient is currently logged in
    if (currentPatientSession && currentPatientSession.id === nextPatient.id) {
      setCurrentPatientSession({
        ...nextPatient,
        status: 'In-Consultation',
        doctorId: doctor.id,
        doctorName: doctor.name,
        estimatedWaitTime: 0
      });
    }

    return nextPatient;
  };

  // Complete a patient's consultation with prescription and notes, and automatically queue a pending prescription order for the pharmacy
  const completeConsultation = (
    doctorId: string, 
    notes: string, 
    prescriptionText: string, 
    medicinesDeducted: { medicineId: string; quantity: number }[]
  ) => {
    const activePatient = patients.find(p => p.doctorId === doctorId && p.status === 'In-Consultation');
    if (!activePatient) return;

    // Update patient to completed status with notes
    setPatients(prev => prev.map(p => p.id === activePatient.id ? {
      ...p,
      status: 'Completed',
      consultationNotes: notes,
      prescription: prescriptionText,
    } : p));

    // Free the doctor
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, status: 'Active', currentPatientId: undefined } : d));

    // Queue a Prescription Order for the pharmacy instead of direct stock deduction
    if (medicinesDeducted && medicinesDeducted.length > 0) {
      const orderId = `rx-${Date.now()}`;
      const rxMedicines = medicinesDeducted.map(item => {
        const med = medicines.find(m => m.id === item.medicineId);
        return {
          medicineId: item.medicineId,
          name: med ? med.name : 'Unknown Medicine',
          quantity: item.quantity
        };
      });

      const doctorObj = doctors.find(d => d.id === doctorId);

      const newOrder: PrescriptionOrder = {
        id: orderId,
        patientId: activePatient.id,
        patientName: activePatient.name,
        patientToken: activePatient.tokenNumber,
        doctorId: doctorId,
        doctorName: doctorObj ? doctorObj.name : 'Doctor',
        medicines: rxMedicines,
        status: 'Pending',
        prescriptionText: prescriptionText,
        createdTime: new Date().toISOString()
      };

      setPrescriptionOrders(prev => [newOrder, ...prev]);
    }

    // Sync session patient if active
    if (currentPatientSession && currentPatientSession.id === activePatient.id) {
      setCurrentPatientSession({
        ...activePatient,
        status: 'Completed',
        consultationNotes: notes,
        prescription: prescriptionText,
      });
    }
  };

  // Add prescription order manually (from Doctor's Portal lookup)
  const addPrescriptionOrder = (orderData: Omit<PrescriptionOrder, 'id' | 'status' | 'createdTime'>) => {
    const newOrder: PrescriptionOrder = {
      ...orderData,
      id: `rx-${Date.now()}`,
      status: 'Pending',
      createdTime: new Date().toISOString()
    };
    
    setPrescriptionOrders(prev => [newOrder, ...prev]);

    // Also update patient's prescription record
    setPatients(prev => prev.map(p => p.id === orderData.patientId ? {
      ...p,
      prescription: orderData.prescriptionText
    } : p));

    if (currentPatientSession && currentPatientSession.id === orderData.patientId) {
      setCurrentPatientSession({
        ...currentPatientSession,
        prescription: orderData.prescriptionText
      });
    }
  };

  const packPrescriptionOrder = (orderId: string) => {
    setPrescriptionOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Packed' } : o));
  };

  const collectPrescriptionOrder = (orderId: string) => {
    const order = prescriptionOrders.find(o => o.id === orderId);
    if (!order) return;

    setPrescriptionOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Collected' } : o));

    // Deduct stock of each medicine
    if (order.medicines && order.medicines.length > 0) {
      setMedicines(prev => prev.map(med => {
        const item = order.medicines.find(m => m.medicineId === med.id);
        if (item) {
          return {
            ...med,
            stock: Math.max(0, med.stock - item.quantity)
          };
        }
        return med;
      }));
    }
  };


  // Admit a patient to a specific ward bed
  const admitPatientToBed = (patientId: string, bedId: string) => {
    const patient = patients.find(p => p.id === patientId);
    const bed = beds.find(b => b.id === bedId);
    
    if (!patient || !bed || bed.status !== 'Available') return;

    // Update bed status to 'Occupied'
    setBeds(prev => prev.map(b => b.id === bedId ? {
      ...b,
      status: 'Occupied',
      patientId: patient.id,
      patientName: patient.name,
      admissionTime: new Date().toISOString()
    } : b));

    // Update patient status to 'Admitted'
    setPatients(prev => prev.map(p => p.id === patientId ? {
      ...p,
      status: 'Admitted',
      admittedWard: `${bed.type} Ward`,
      admittedBedId: bed.id
    } : p));

    // Update active patient session if this patient is logged in
    if (currentPatientSession && currentPatientSession.id === patientId) {
      setCurrentPatientSession({
        ...patient,
        status: 'Admitted',
        admittedWard: `${bed.type} Ward`,
        admittedBedId: bed.id
      });
    }
  };

  // Release a patient from a bed and set the bed status
  const releasePatientFromBed = (bedId: string) => {
    const bed = beds.find(b => b.id === bedId);
    if (!bed || !bed.patientId) return;

    const patientId = bed.patientId;

    // Update patient status back to 'Completed' (since they are leaving the hospital)
    setPatients(prev => prev.map(p => p.id === patientId ? {
      ...p,
      status: 'Completed',
    } : p));

    // Reset bed status to available
    setBeds(prev => prev.map(b => b.id === bedId ? {
      ...b,
      status: 'Available',
      patientId: undefined,
      patientName: undefined,
      admissionTime: undefined
    } : b));

    // Update active patient session if relevant
    if (currentPatientSession && currentPatientSession.id === patientId) {
      setCurrentPatientSession({
        ...currentPatientSession,
        status: 'Completed'
      });
    }
  };

  // Set bed under maintenance or available
  const setBedMaintenance = (bedId: string, underMaintenance: boolean) => {
    setBeds(prev => prev.map(b => b.id === bedId ? {
      ...b,
      status: underMaintenance ? 'Under Maintenance' : 'Available',
      patientId: undefined,
      patientName: undefined,
      admissionTime: undefined
    } : b));
  };

  // Update Pharmacy Medicine Stock
  const updateMedicineStock = (medicineId: string, newStock: number) => {
    setMedicines(prev => prev.map(med => med.id === medicineId ? { ...med, stock: newStock } : med));
  };

  // Add new medicine to stock
  const addMedicine = (medicine: Omit<Medicine, 'id'>) => {
    const newId = `med-${Date.now()}`;
    const newMed: Medicine = {
      ...medicine,
      id: newId
    };
    setMedicines(prev => [...prev, newMed]);
  };

  // Simulation: Trigger a realistic ER emergency incoming patient to showcase priority jump on dashboards!
  const triggerEmergencySimulation = () => {
    const names = ['Sarah O\'Connor', 'Marcus Aurelius', 'Bruce Wayne', 'Selina Kyle', 'Arthur Dent'];
    const ailments = ['Acute myocardial infarction (AMI)', 'Crush injury to lower limb', 'Severe respiratory distress', 'Uncontrolled internal bleeding', 'Anaphylactic shock'];
    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomAilment = ailments[Math.floor(Math.random() * ailments.length)];
    
    registerPatient({
      name: randomName,
      age: Math.floor(Math.random() * 50) + 20,
      gender: Math.random() > 0.5 ? 'Male' : 'Female',
      phone: '+1 (555) ' + Math.floor(Math.random() * 899 + 100) + '-' + Math.floor(Math.random() * 8999 + 1000),
      symptoms: randomAilment,
      department: 'Emergency',
      priorityCategory: 'Emergency',
    });
  };

  // Reset demo back to defaults
  const resetToDefault = () => {
    localStorage.removeItem('hospital_patients');
    localStorage.removeItem('hospital_doctors');
    localStorage.removeItem('hospital_beds');
    localStorage.removeItem('hospital_medicines');
    localStorage.removeItem('hospital_active_role');
    localStorage.removeItem('hospital_selected_doctor');
    localStorage.removeItem('hospital_patient_session');
    localStorage.removeItem('hospital_prescription_orders');
    
    setPatients(INITIAL_PATIENTS);
    setDoctors(INITIAL_DOCTORS);
    setBeds(createInitialBeds());
    setMedicines(INITIAL_MEDICINES);
    setPrescriptionOrders([]);
    setActiveRoleState('landing');
    setSelectedDoctorIdState('doc-1');
    setCurrentPatientSessionState(null);
  };

  return (
    <HospitalContext.Provider
      value={{
        patients,
        doctors,
        beds,
        medicines,
        prescriptionOrders,
        activeRole,
        selectedDoctorId,
        currentPatientSession,
        isLoggedIn,
        loggedInRole,
        setIsLoggedIn,
        setLoggedInRole,
        logout,
        setActiveRole,
        setSelectedDoctorId,
        setCurrentPatientSession,
        registerPatient,
        callNextPatient,
        completeConsultation,
        admitPatientToBed,
        releasePatientFromBed,
        setBedMaintenance,
        updateMedicineStock,
        addMedicine,
        addPrescriptionOrder,
        packPrescriptionOrder,
        collectPrescriptionOrder,
        triggerEmergencySimulation,
        resetToDefault,
      }}
    >

      {children}
    </HospitalContext.Provider>
  );
};

export const useHospital = () => {
  const context = useContext(HospitalContext);
  if (context === undefined) {
    throw new Error('useHospital must be used within a HospitalProvider');
  }
  return context;
};

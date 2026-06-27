import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BedDouble,
  CheckCircle2,
  ChevronRight,
  Clock,
  HeartPulse,
  LogOut,
  Pill,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';

type PatientViewSection = 'overview' | 'register' | 'beds' | 'medicines';

export const PatientView: React.FC = () => {
  const {
    patients,
    registerPatient,
    currentPatientSession,
    setCurrentPatientSession,
    beds,
    doctors,
    admitPatientToBed,
    releasePatientFromBed,
    prescriptionOrders,
  } = useHospital();

  const [activeSection, setActiveSection] = useState<PatientViewSection>('overview');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [department, setDepartment] = useState('General OPD');
  const [priorityCategory, setPriorityCategory] = useState<'Emergency' | 'Senior Citizen' | 'Normal'>('Normal');
  const [isEmergency, setIsEmergency] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [searchToken, setSearchToken] = useState('');
  const [lookupError, setLookupError] = useState('');

  const getAISymptomTriage = (text: string) => {
    if (!text) return null;
    const lower = text.toLowerCase();
    if (lower.includes('chest') || lower.includes('heart') || lower.includes('breathing') || lower.includes('unconscious') || lower.includes('bleeding') || lower.includes('stroke')) {
      return { level: 'Emergency', severity: 'Critical Red Alert', wait: '2 mins', desc: 'Direct intake to ER Bay recommended.' };
    }
    if (lower.includes('fever') && parseInt(age) < 5) {
      return { level: 'High Normal', severity: 'High Priority Pediatrics', wait: '10-15 mins', desc: 'Shorter wait priority for infants.' };
    }
    if (parseInt(age) >= 65) {
      return { level: 'Senior Citizen', severity: 'Priority Triage', wait: '8 mins', desc: 'Fast-tracked senior consultation.' };
    }
    return { level: 'Normal', severity: 'Standard Level 3', wait: '25-35 mins', desc: 'Standard queues.' };
  };

  const aiTriage = getAISymptomTriage(symptoms);

  const lookupQueuePosition = (patient: any) => {
    if (!patient || patient.status !== 'Waiting') return 0;
    const departmentQueue = patients.filter(p => p.department === patient.department && p.status === 'Waiting').sort((a, b) => new Date(a.registerTime).getTime() - new Date(b.registerTime).getTime());
    const index = departmentQueue.findIndex(p => p.id === patient.id);
    return index !== -1 ? index + 1 : 1;
  };

  const servingToken = (dept: string) => {
    const serving = patients.find(p => p.department === dept && p.status === 'In-Consultation');
    return serving ? serving.tokenNumber : 'None';
  };

  const waitingQueue = patients.filter(p => p.status === 'Waiting').sort((a, b) => {
    const score = { Emergency: 3, 'Senior Citizen': 2, Normal: 1 } as const;
    const scoreA = score[a.priorityCategory];
    const scoreB = score[b.priorityCategory];
    if (scoreA !== scoreB) return scoreB - scoreA;
    return new Date(a.registerTime).getTime() - new Date(b.registerTime).getTime();
  });

  const admittedPatients = patients.filter(p => p.status === 'Admitted');
  const assignedMedicineOrders = prescriptionOrders.filter(order => order.patientId === currentPatientSession?.id);

  const getRecommendedBed = (patient: any) => {
    if (patient.priorityCategory === 'Emergency') {
      return beds.find(b => b.type === 'Emergency' && b.status === 'Available') || beds.find(b => b.type === 'ICU' && b.status === 'Available');
    }
    if (patient.priorityCategory === 'Senior Citizen') {
      return beds.find(b => b.type === 'General' && b.status === 'Available') || beds.find(b => b.type === 'ICU' && b.status === 'Available');
    }
    return beds.find(b => b.type === 'General' && b.status === 'Available') || beds.find(b => b.type === 'Emergency' && b.status === 'Available');
  };

  const quickAdmit = (patient: any) => {
    const bed = getRecommendedBed(patient);
    if (bed) admitPatientToBed(patient.id, bed.id);
  };

  const quickRelease = (patient: any) => {
    const bed = beds.find(b => b.patientId === patient.id);
    if (bed) releasePatientFromBed(bed.id);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age || !phone || !symptoms) return;

    const emergencyKeywords = ['chest pain', 'heart attack', 'unconscious', 'severe bleeding', 'stroke', 'breathing difficulty', 'accident', 'seizure', 'critical injury'];
    const lowerSymptoms = symptoms.toLowerCase();
    const detectedEmergency = emergencyKeywords.some(keyword => lowerSymptoms.includes(keyword));

    let finalPriority: 'Emergency' | 'Senior Citizen' | 'Normal' = 'Normal';
    let finalDept = department;
    setWarningMessage(null);

    if (detectedEmergency) {
      finalPriority = 'Emergency';
      finalDept = 'Emergency';
    } else if (isEmergency) {
      const warnText = 'Your symptoms do not appear to be critical. Please proceed through standard OPD evaluation.';
      setWarningMessage(warnText);
      finalPriority = parseInt(age) >= 65 ? 'Senior Citizen' : 'Normal';
      if (finalDept === 'Emergency') finalDept = 'General OPD';
    } else {
      finalPriority = parseInt(age) >= 65 ? 'Senior Citizen' : 'Normal';
    }

    setTimeout(() => {
      registerPatient({
        name,
        age: parseInt(age),
        gender,
        phone,
        address,
        symptoms,
        department: finalDept,
        priorityCategory: finalPriority,
      });
      setActiveSection('overview');
    }, 800);
  };

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const match = patients.find(p => p.tokenNumber.toUpperCase() === searchToken.toUpperCase().trim());
    if (match) {
      setCurrentPatientSession(match);
      setActiveSection('overview');
    } else {
      setLookupError('Token not found. Please verify and try again.');
    }
  };

  const menuItems = [
    { id: 'overview', label: 'Queue & Care', icon: Users },
    { id: 'register', label: 'Register Token', icon: Ticket },
    { id: 'beds', label: 'Bed Availability', icon: BedDouble },
    { id: 'medicines', label: 'Medicine Tracking', icon: Pill },
  ] as const;

  const renderContent = () => {
    if (activeSection === 'register') {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-2">
            <span className="rounded-xl border border-blue-100 bg-blue-50 p-2 text-blue-600"><Ticket className="h-5 w-5" /></span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Patient Intake Form</h3>
              <p className="text-xs text-slate-500">Register for a token and let the system triage your case.</p>
            </div>
          </div>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Full Name</label><input value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500" /></div>
              <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Phone</label><input value={phone} onChange={(e) => setPhone(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500" /></div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Age</label><input type="number" value={age} onChange={(e) => setAge(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500" /></div>
              <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Gender</label><select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
              <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Department</label><select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"><option value="General OPD">General OPD</option><option value="Cardiology">Cardiology</option><option value="Pediatrics">Pediatrics</option><option value="Orthopedics">Orthopedics</option><option value="Emergency">Emergency</option></select></div>
            </div>
            <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Address</label><input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500" /></div>
            <div><label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Symptoms</label><textarea rows={3} value={symptoms} onChange={(e) => setSymptoms(e.target.value)} required className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500" /></div>
            <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-3"><label className="flex items-center gap-2 text-sm font-semibold text-rose-700"><input type="checkbox" checked={isEmergency} onChange={(e) => setIsEmergency(e.target.checked)} className="h-4 w-4" />Mark as emergency case</label></div>
            {warningMessage && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">{warningMessage}</div>}
            {aiTriage && <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4"><div className="flex items-center gap-2 text-sm font-bold text-blue-700"><Sparkles className="h-4 w-4" />AI triage result</div><div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-700"><span className="rounded-full bg-white px-3 py-1">Priority: {aiTriage.level}</span><span className="rounded-full bg-white px-3 py-1">Wait: {aiTriage.wait}</span><span className="rounded-full bg-white px-3 py-1">{aiTriage.desc}</span></div></div>}
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">Register Token<ArrowRight className="h-4 w-4" /></button>
          </form>
        </div>
      );
    }

    if (activeSection === 'beds') {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between"><div><h3 className="text-lg font-bold text-slate-900">Ward Bed Availability</h3><p className="text-xs text-slate-500">Emergency and routine patients can be moved to beds quickly from this view.</p></div></div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{beds.map(bed => <div key={bed.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-bold text-slate-900">{bed.number}</p><p className="text-[11px] text-slate-500">{bed.type} Ward</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${bed.status === 'Available' ? 'bg-emerald-100 text-emerald-700' : bed.status === 'Occupied' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>{bed.status}</span></div><p className="mt-3 text-sm text-slate-600">{bed.patientName || 'No patient assigned'}</p>{bed.status === 'Occupied' && bed.patientId && <button onClick={() => releasePatientFromBed(bed.id)} className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">Release Bed</button>}</div>)}</div>
        </div>
      );
    }

    if (activeSection === 'medicines') {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6"><h3 className="text-lg font-bold text-slate-900">Medicine Allocation Tracking</h3><p className="text-xs text-slate-500">Your doctor-issued medications appear here with pharmacy status.</p></div>
          {currentPatientSession ? (assignedMedicineOrders.length > 0 ? <div className="space-y-3">{assignedMedicineOrders.map(order => <div key={order.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-bold text-slate-900">Prescription from {order.doctorName}</p><p className="text-[11px] text-slate-500">Doctor ID: {order.doctorId}</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">{order.status}</span></div><ul className="mt-3 space-y-2 text-sm text-slate-700">{order.medicines.map(item => <li key={item.medicineId} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"><span>{item.name}</span><span className="font-semibold">x{item.quantity}</span></li>)}</ul></div>)}</div> : <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">No medicines have been assigned to you yet.</div>) : <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">Register or look up your token to see medicine updates.</div>}
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-lg font-bold text-slate-900">Queue & Care Overview</h3><p className="text-xs text-slate-500">Emergency cases are prioritized and routine patients can be admitted to available beds.</p></div><div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">{waitingQueue.length} patients waiting</div></div>
          <div className="grid gap-4 xl:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="mb-3 flex items-center gap-2 text-rose-700"><AlertTriangle className="h-4 w-4" /><h4 className="text-sm font-bold uppercase tracking-[0.2em]">Emergency queue</h4></div><div className="space-y-2">{waitingQueue.filter(p => p.priorityCategory === 'Emergency').length === 0 ? <p className="text-sm text-slate-500">No emergency cases pending.</p> : waitingQueue.filter(p => p.priorityCategory === 'Emergency').map(patient => <div key={patient.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-3"><div><p className="text-sm font-semibold text-slate-800">{patient.name}</p><p className="text-[11px] text-slate-500">{patient.tokenNumber} • {patient.department}</p></div><button onClick={() => quickAdmit(patient)} className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white">Admit now</button></div>)}</div></div><div className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="mb-3 flex items-center gap-2 text-blue-700"><Users className="h-4 w-4" /><h4 className="text-sm font-bold uppercase tracking-[0.2em]">Normal / senior queue</h4></div><div className="space-y-2">{waitingQueue.filter(p => p.priorityCategory !== 'Emergency').length === 0 ? <p className="text-sm text-slate-500">No routine cases pending.</p> : waitingQueue.filter(p => p.priorityCategory !== 'Emergency').map(patient => <div key={patient.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-3"><div><p className="text-sm font-semibold text-slate-800">{patient.name}</p><p className="text-[11px] text-slate-500">{patient.tokenNumber} • {patient.department}</p></div><button onClick={() => quickAdmit(patient)} className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">Move to bed</button></div>)}</div></div></div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-4 flex items-center justify-between"><div><h3 className="text-lg font-bold text-slate-900">Current Patient Session</h3><p className="text-xs text-slate-500">The active patient ticket and care status appear here.</p></div>{currentPatientSession && <button onClick={() => setCurrentPatientSession(null)} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"><LogOut className="h-4 w-4" />End Session</button>}</div>{currentPatientSession ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold text-slate-900">{currentPatientSession.name}</p><p className="text-[11px] text-slate-500">Token {currentPatientSession.tokenNumber} • {currentPatientSession.department}</p></div><div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{currentPatientSession.status}</div></div><div className="mt-4 grid gap-3 md:grid-cols-3"><div className="rounded-xl bg-white p-3"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Estimated Wait</p><p className="mt-1 text-sm font-bold text-slate-900">{currentPatientSession.estimatedWaitTime} min</p></div><div className="rounded-xl bg-white p-3"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Assigned Doctor</p><p className="mt-1 text-sm font-bold text-slate-900">{currentPatientSession.doctorName || 'Pending'}</p></div><div className="rounded-xl bg-white p-3"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Bed</p><p className="mt-1 text-sm font-bold text-slate-900">{currentPatientSession.admittedBedId ? currentPatientSession.admittedBedId : 'Not assigned'}</p></div></div></div> : <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">Register or look up a token to see your live status here.</div>}</div><div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-4 flex items-center justify-between"><div><h3 className="text-lg font-bold text-slate-900">Admitted Patients</h3><p className="text-xs text-slate-500">Quick discharge actions keep bed usage current.</p></div></div><div className="space-y-3">{admittedPatients.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">No patients currently admitted.</div> : admittedPatients.map(patient => <div key={patient.id} className="flex flex-wrap items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"><div><p className="text-sm font-semibold text-slate-800">{patient.name}</p><p className="text-[11px] text-slate-500">{patient.admittedWard} • {patient.admittedBedId}</p></div><button onClick={() => quickRelease(patient)} className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">Release patient</button></div>)}</div></div>
      </div>
    );
  };

  return (
    <div id="patient-view-container" className="min-h-[calc(100vh-4rem)] bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-6"><div><span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"><Activity className="h-3.5 w-3.5" />Patient Self-Service Hub</span><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Patient Portal</h1><p className="mt-1 text-sm text-slate-500">Register tokens, check bed capacity, and track medicines issued by your doctor.</p></div>{currentPatientSession && <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-right shadow-sm"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Welcome</p><p className="text-sm font-bold text-slate-900">{currentPatientSession.name}</p><p className="text-[10px] text-slate-500">Last visit: {new Date(currentPatientSession.registerTime).toLocaleDateString()}</p></div>}</div>
        <div className="mb-8 grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]"><aside className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"><h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Patient Menu</h2><div className="mt-4 space-y-2">{menuItems.map(item => { const Icon = item.icon; const isActive = activeSection === item.id; return <button key={item.id} onClick={() => setActiveSection(item.id as PatientViewSection)} className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left text-sm font-semibold transition-all ${isActive ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'}`}><span className="flex items-center gap-2"><Icon className="h-4 w-4" />{item.label}</span><ChevronRight className="h-4 w-4" /></button>; })}</div><div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center gap-2 text-sm font-bold text-slate-700"><HeartPulse className="h-4 w-4 text-rose-500" />Quick token lookup</div><form onSubmit={handleLookup} className="mt-3 space-y-2"><input value={searchToken} onChange={(e) => setSearchToken(e.target.value)} placeholder="Enter token" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" /><button type="submit" className="w-full rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Find my token</button></form>{lookupError && <p className="mt-2 text-xs text-rose-600">{lookupError}</p>}</div></aside><div>{renderContent()}</div></div>
      </div>
    </div>
  );
};

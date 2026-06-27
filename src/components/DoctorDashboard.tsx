import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { 
  Stethoscope, Users, CheckCircle, PlusCircle, AlertCircle, Clock, FileText, 
  Pill, ChevronRight, Activity, LogOut, ArrowRight, BedDouble, ShieldAlert, 
  BadgeInfo, Search, Eye, Sparkles, Check, HelpCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const DoctorDashboard: React.FC = () => {
  const {
    patients,
    doctors,
    beds,
    medicines,
    selectedDoctorId,
    setSelectedDoctorId,
    callNextPatient,
    completeConsultation,
    admitPatientToBed,
    addPrescriptionOrder,
  } = useHospital();

  // Consultation Session Form State
  const [consultationNotes, setConsultationNotes] = useState('');
  const [prescriptionText, setPrescriptionText] = useState('');
  const [prescribedMedId, setPrescribedMedId] = useState(medicines[0]?.id || '');
  const [prescribedQuantity, setPrescribedQuantity] = useState('1');
  const [prescribedList, setPrescribedList] = useState<{ medicineId: string; name: string; quantity: number }[]>([]);

  // Admission Module State
  const [showAdmissionPanel, setShowAdmissionPanel] = useState(false);
  const [selectedWard, setSelectedWard] = useState<'ICU' | 'General' | 'Emergency'>('General');
  const [selectedBedId, setSelectedBedId] = useState('');

  // Direct Prescription Module States
  const [directPatientId, setDirectPatientId] = useState('');
  const [directSearchError, setDirectSearchError] = useState('');
  const [directPatientFound, setDirectPatientFound] = useState<any>(null);
  const [directMedId, setDirectMedId] = useState(medicines[0]?.id || '');
  const [directQuantity, setDirectQuantity] = useState('1');
  const [directPrescribedList, setDirectPrescribedList] = useState<{ medicineId: string; name: string; quantity: number }[]>([]);
  const [showDirectPrescriptionPanel, setShowDirectPrescriptionPanel] = useState(false);

  // Success Overlay Modals
  const [showAdmissionSuccessModal, setShowAdmissionSuccessModal] = useState(false);
  const [showRxSuccessModal, setShowRxSuccessModal] = useState(false);
  const [successModalData, setSuccessModalData] = useState<{ patientName: string; detail: string; sector?: string; prevNum?: number; newNum?: number } | null>(null);
  const [queueSearch, setQueueSearch] = useState('');
  const [queuePriorityFilter, setQueuePriorityFilter] = useState<'All' | 'Emergency' | 'Senior Citizen' | 'Normal'>('All');

  // Active Doctor Information
  const currentDoctor = doctors.find(d => d.id === selectedDoctorId) || doctors[0];

  // Patients waiting in this doctor's department
  const doctorWaitingList = patients.filter(
    p => p.status === 'Waiting' && (p.department === currentDoctor.department || (currentDoctor.department === 'General OPD' && p.department !== 'Emergency'))
  ).sort((a, b) => {
    // Priority first
    const score = { 'Emergency': 3, 'Senior Citizen': 2, 'Normal': 1 };
    const scoreA = score[a.priorityCategory] || 0;
    const scoreB = score[b.priorityCategory] || 0;
    if (scoreA !== scoreB) return scoreB - scoreA;
    return new Date(a.registerTime).getTime() - new Date(b.registerTime).getTime();
  });

  // Doctor's active patient
  const activePatient = patients.find(p => p.doctorId === currentDoctor.id && p.status === 'In-Consultation');

  // Completed patients today
  const completedPatientsCount = patients.filter(p => p.doctorId === currentDoctor.id && p.status === 'Completed').length;

  // Dynamic Census Calculation with base seeds
  const getWardBaseCensus = (ward: 'ICU' | 'General' | 'Emergency') => {
    const occupiedInBeds = beds.filter(b => b.type === ward && b.status === 'Occupied').length;
    if (ward === 'ICU') return 78 + occupiedInBeds;
    if (ward === 'General') return 124 + occupiedInBeds;
    return 45 + occupiedInBeds;
  };

  const handleCallNext = () => {
    const nextPatient = callNextPatient(currentDoctor.id);
    if (nextPatient) {
      // Clear old form data for new patient
      setConsultationNotes('');
      setPrescriptionText('');
      setPrescribedList([]);
    }
  };

  const handleAddMedicineToPrescription = () => {
    if (!prescribedMedId) return;
    const med = medicines.find(m => m.id === prescribedMedId);
    if (!med) return;

    const qty = parseInt(prescribedQuantity) || 1;
    if (qty > med.stock) {
      alert(`Warning: Insufficient pharmacy stock. Only ${med.stock} ${med.unit} available.`);
      return;
    }

    // Add to list
    setPrescribedList(prev => {
      const exists = prev.find(item => item.medicineId === prescribedMedId);
      if (exists) {
        return prev.map(item => item.medicineId === prescribedMedId ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prev, { medicineId: prescribedMedId, name: med.name, quantity: qty }];
    });

    // Append prescription text
    setPrescriptionText(prev => prev ? `${prev}, ${med.name} (x${qty})` : `${med.name} (x${qty})`);
  };

  const handleCompleteConsultation = () => {
    if (!activePatient) return;

    // Deductions array format
    const deductions = prescribedList.map(item => ({
      medicineId: item.medicineId,
      quantity: item.quantity
    }));

    completeConsultation(
      currentDoctor.id,
      consultationNotes || 'Routine consultation completed.',
      prescriptionText || 'No specific medication needed.',
      deductions
    );

    setSuccessModalData({
      patientName: activePatient.name,
      detail: prescribedList.length > 0 
        ? `Prescription dispatched to pharmacy. Patient can pick up medication with their ID.` 
        : `Consultation finalized. No medicines prescribed.`
    });
    setShowRxSuccessModal(true);

    // Reset form states
    setConsultationNotes('');
    setPrescriptionText('');
    setPrescribedList([]);
  };

  const handleAdmitPatient = () => {
    if (!activePatient || !selectedBedId) return;

    const admissionBed = beds.find(b => b.id === selectedBedId);
    const wardType = selectedWard;
    
    // Census dynamics
    const prevCensus = getWardBaseCensus(wardType);
    const newCensus = prevCensus + 1;

    // Call Context to assign patient to bed
    admitPatientToBed(activePatient.id, selectedBedId);

    // Record complete with admitting note
    const notes = consultationNotes 
      ? `${consultationNotes}. ADMITTED to ${selectedWard} Ward, Bed ${admissionBed?.number}.`
      : `Patient admitted to ${selectedWard} Ward, Bed ${admissionBed?.number} for observation.`;

    const deductions = prescribedList.map(item => ({
      medicineId: item.medicineId,
      quantity: item.quantity
    }));

    completeConsultation(
      currentDoctor.id,
      notes,
      prescriptionText || 'Supportive medications active.',
      deductions
    );

    // Trigger Success Popup
    setSuccessModalData({
      patientName: activePatient.name,
      detail: `Admitted successfully to ${selectedWard} Ward (Bed ${admissionBed?.number}).`,
      sector: selectedWard,
      prevNum: prevCensus,
      newNum: newCensus
    });
    setShowAdmissionSuccessModal(true);

    // Reset fields
    setShowAdmissionPanel(false);
    setSelectedBedId('');
    setConsultationNotes('');
    setPrescriptionText('');
    setPrescribedList([]);
  };

  // Direct Prescription Lookup & Entry handlers
  const handleDirectSearch = () => {
    setDirectSearchError('');
    setDirectPatientFound(null);
    setDirectPrescribedList([]);

    if (!directPatientId.trim()) {
      setDirectSearchError('Please enter a patient ID or Token.');
      return;
    }

    const patient = patients.find(
      p => p.id.toLowerCase() === directPatientId.toLowerCase().trim() || 
           p.tokenNumber.toLowerCase() === directPatientId.toLowerCase().trim()
    );

    if (patient) {
      setDirectPatientFound(patient);
    } else {
      setDirectSearchError('No registered patient found with this ID or Token.');
    }
  };

  const handleAddDirectMedicine = () => {
    if (!directMedId) return;
    const med = medicines.find(m => m.id === directMedId);
    if (!med) return;

    const qty = parseInt(directQuantity) || 1;
    if (qty > med.stock) {
      alert(`Warning: Insufficient pharmacy stock. Only ${med.stock} ${med.unit} available.`);
      return;
    }

    setDirectPrescribedList(prev => {
      const exists = prev.find(item => item.medicineId === directMedId);
      if (exists) {
        return prev.map(item => item.medicineId === directMedId ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prev, { medicineId: directMedId, name: med.name, quantity: qty }];
    });
  };

  const handleSendDirectPrescription = () => {
    if (!directPatientFound || directPrescribedList.length === 0) return;

    const rxText = directPrescribedList.map(item => `${item.name} (x${item.quantity})`).join(', ');

    addPrescriptionOrder({
      patientId: directPatientFound.id,
      patientName: directPatientFound.name,
      patientToken: directPatientFound.tokenNumber,
      doctorId: currentDoctor.id,
      doctorName: currentDoctor.name,
      medicines: directPrescribedList,
      prescriptionText: rxText,
    });

    setSuccessModalData({
      patientName: directPatientFound.name,
      detail: `Prescription dispatched to pharmacy. Pharmacy staff will prepare it for pick up.`
    });
    setShowRxSuccessModal(true);

    // Reset Direct Form
    setDirectPatientId('');
    setDirectPatientFound(null);
    setDirectPrescribedList([]);
  };

  // Get available beds filtered by chosen ward type
  const wardBeds = beds.filter(b => b.type === selectedWard && b.status === 'Available');

  return (
    <div id="doctor-workspace" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      <div className="mb-8 flex flex-wrap justify-between items-center gap-4 bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl">
            <Stethoscope className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Doctor Portal</h1>
            <p className="text-[10px] text-slate-500">Only your assigned patients and consultation tasks are shown here.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowDirectPrescriptionPanel(!showDirectPrescriptionPanel)}
            className="rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 px-4 py-2 text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Pill className="h-4 w-4" />
            Direct Rx Portal (by ID)
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Logged in as:</span>
            <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              {currentDoctor.name}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Queue & Appointments (4 spans) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Doctor Stats Mini-Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700">
                {currentDoctor.name.split(' ').pop()?.substring(0, 2)}
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-slate-800">{currentDoctor.name}</h3>
                <p className="text-[10px] text-emerald-600 font-bold">{currentDoctor.department} • {currentDoctor.roomNumber}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-100">
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Waiting</span>
                <p className="text-sm font-black text-amber-500 mt-0.5">{doctorWaitingList.length}</p>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Today</span>
                <p className="text-sm font-black text-indigo-500 mt-0.5">{currentDoctor.todayPatientsCount}</p>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Status</span>
                <p className="text-xs font-bold text-emerald-500 mt-0.5">{currentDoctor.status}</p>
              </div>
            </div>
          </div>

          {/* Department Queue List */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 p-4 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="h-4 w-4 text-slate-400" />
                Patient Intake Queue ({doctorWaitingList.length})
              </h3>
            </div>

            <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
              {doctorWaitingList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  <CheckCircle className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                  All outpatient tokens served for this department!
                </div>
              ) : (
                doctorWaitingList
                  .filter((p) => {
                    const searchLower = queueSearch.toLowerCase();
                    const matchesSearch = p.name.toLowerCase().includes(searchLower) || p.tokenNumber.toLowerCase().includes(searchLower) || p.symptoms.toLowerCase().includes(searchLower);
                    const matchesPriority = queuePriorityFilter === 'All' || p.priorityCategory === queuePriorityFilter;
                    return matchesSearch && matchesPriority;
                  })
                  .map((p, idx) => (
                  <div key={p.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-all">
                    <div className="space-y-1 pr-3 flex-grow">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs font-bold text-slate-800">{p.tokenNumber}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                          p.priorityCategory === 'Emergency' ? 'bg-red-50 text-red-600' :
                          p.priorityCategory === 'Senior Citizen' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {p.priorityCategory}
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800 truncate max-w-[150px]">{p.name}</h4>
                      <p className="text-[10px] text-slate-400 truncate max-w-[180px]">{p.symptoms}</p>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-slate-400 font-medium">Wait Time</p>
                      <p className="text-xs font-bold text-slate-700 font-mono">{p.estimatedWaitTime} min</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Direct Prescription Portal OR Active Patient Electronic Health Record */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            
            {showDirectPrescriptionPanel ? (
              <motion.div
                key="direct-rx-panel"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm space-y-6"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl">
                      <Pill className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Direct Prescription Portal</h2>
                      <p className="text-[10px] text-slate-400">Search patient record by ID or Token Number to dispense directly</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDirectPrescriptionPanel(false)}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Close [X]
                  </button>
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Enter Patient ID (e.g. p-1, p-6) or Token (e.g. SNR-101)"
                      value={directPatientId}
                      onChange={(e) => setDirectPatientId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <button
                    onClick={handleDirectSearch}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 cursor-pointer active:scale-95"
                  >
                    Search Patient
                  </button>
                </div>

                {directSearchError && (
                  <p className="text-xs font-medium text-red-500 bg-red-50 p-2.5 rounded-lg">{directSearchError}</p>
                )}

                {directPatientFound && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-4 border border-slate-100 rounded-xl p-4 bg-slate-50/50"
                  >
                    <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{directPatientFound.name}</h3>
                        <p className="text-[10px] text-slate-500">
                          Age: {directPatientFound.age} | Gender: {directPatientFound.gender} | Priority: {directPatientFound.priorityCategory}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-black bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-800">
                        {directPatientFound.tokenNumber}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Select Medicine</label>
                        <select
                          value={directMedId}
                          onChange={(e) => setDirectMedId(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-3 text-xs outline-none"
                        >
                          <option value="">-- Choose medication --</option>
                          {medicines.map(m => (
                            <option key={m.id} value={m.id} disabled={m.stock <= 0}>
                              {m.name} ({m.stock} remaining)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Quantity</label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1"
                            value={directQuantity}
                            onChange={(e) => setDirectQuantity(e.target.value)}
                            className="w-16 rounded-lg border border-slate-200 py-1.5 px-2 text-xs text-center"
                          />
                          <button
                            type="button"
                            onClick={handleAddDirectMedicine}
                            className="flex-grow rounded-lg bg-indigo-900 hover:bg-indigo-800 text-white text-xs font-semibold cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>

                    {directPrescribedList.length > 0 && (
                      <div className="mt-4 p-3 bg-white border border-slate-100 rounded-lg space-y-2">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase">Selected Medicines for Pharmacy</span>
                        <div className="flex flex-wrap gap-1.5">
                          {directPrescribedList.map((item, i) => (
                            <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-1 text-[10px] font-bold border border-indigo-100">
                              <Pill className="h-3 w-3" />
                              {item.name} x{item.quantity}
                            </span>
                          ))}
                        </div>

                        <button
                          onClick={handleSendDirectPrescription}
                          className="w-full mt-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-2 text-xs font-bold cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-1.5"
                        >
                          <Check className="h-4 w-4" />
                          Send Rx Notification to Pharmacy
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            ) : showAdmissionPanel && activePatient ? (
              /* Dedicated full-view screen for Ward Bed Admission and Sector Sizing */
              <motion.div
                key="ward-admission-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="rounded-2xl border border-rose-200 bg-white p-6 shadow-sm space-y-6"
              >
                <div className="flex items-center justify-between border-b border-rose-100 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl">
                      <BedDouble className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Ward Admission & Sector Assignment</h2>
                      <p className="text-[10px] text-slate-400">Admitting Patient: <strong className="text-rose-950 font-bold">{activePatient.name}</strong></p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowAdmissionPanel(false)}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Cancel [X]
                  </button>
                </div>

                <div className="bg-rose-50/30 rounded-xl border border-rose-100 p-4 space-y-3">
                  <h3 className="text-xs font-black text-rose-950 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4 text-rose-500" />
                    Select Sector & Review Census Rates
                  </h3>
                  <p className="text-[11px] text-rose-800 leading-normal">
                    Assessing clinical priority profile. System computes live department census stats. Admitting the patient will increment the department's active patient headcount.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    {(['ICU', 'General', 'Emergency'] as const).map(w => {
                      const censusVal = getWardBaseCensus(w);
                      const isSelected = selectedWard === w;
                      return (
                        <button
                          key={w}
                          type="button"
                          onClick={() => {
                            setSelectedWard(w);
                            setSelectedBedId('');
                          }}
                          className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-28 ${
                            isSelected 
                              ? 'bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-600/10' 
                              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div>
                            <span className={`text-[10px] font-black uppercase tracking-wider ${isSelected ? 'text-rose-100' : 'text-slate-400'}`}>
                              {w} Sector
                            </span>
                            <p className="text-xl font-extrabold mt-1">{censusVal} Patients</p>
                          </div>
                          
                          <span className={`text-[9px] font-bold ${isSelected ? 'text-white/80' : 'text-slate-500'}`}>
                            {isSelected ? '✓ Selected Sector' : 'Click to Select'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Available Beds in {selectedWard} Sector
                    </label>
                    <select
                      value={selectedBedId}
                      onChange={(e) => setSelectedBedId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 px-4 text-xs outline-none focus:border-rose-500"
                    >
                      <option value="">-- Choose an available Bed --</option>
                      {wardBeds.map(b => (
                        <option key={b.id} value={b.id}>{b.number} (Floor Bay)</option>
                      ))}
                    </select>
                    {wardBeds.length === 0 && (
                      <p className="text-xs text-red-600 mt-2 font-bold bg-red-50 p-2.5 rounded-lg">
                        ⚠️ No beds available in {selectedWard} Ward. High priority patient arrival may trigger displacement from general.
                      </p>
                    )}
                  </div>

                  <button
                    onClick={handleAdmitPatient}
                    disabled={!selectedBedId}
                    className="w-full rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white py-3.5 text-xs font-semibold cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="h-4.5 w-4.5" />
                    Admit & Update {selectedWard} Census from {getWardBaseCensus(selectedWard)} to {getWardBaseCensus(selectedWard) + 1}
                  </button>
                </div>
              </motion.div>
            ) : activePatient ? (
              <motion.div
                key="active-consultation"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                
                {/* EHR Header Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  
                  <div className="flex flex-wrap justify-between items-start gap-4 border-b border-slate-100 pb-5">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-100 px-2 py-0.5 text-[9px] font-bold text-red-600 uppercase tracking-wider animate-pulse">
                        <Activity className="h-3 w-3" />
                        In consultation
                      </span>
                      <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-2">{activePatient.name}</h2>
                      <p className="text-xs text-slate-500 mt-1">Age: {activePatient.age} | Gender: {activePatient.gender} | Contact: {activePatient.phone}</p>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-right">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Token Number</span>
                      <span className="text-lg font-black font-mono text-slate-900">{activePatient.tokenNumber}</span>
                    </div>
                  </div>

                  {/* Symptom Summary */}
                  <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                      <BadgeInfo className="h-3.5 w-3.5" />
                      Presented Intake Symptoms
                    </span>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed font-medium">"{activePatient.symptoms}"</p>
                  </div>

                  {/* EHR input section */}
                  <div className="mt-6 space-y-4">
                    
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Clinical Diagnoses & Consultation Notes</label>
                      <textarea
                        rows={3}
                        value={consultationNotes}
                        onChange={(e) => setConsultationNotes(e.target.value)}
                        placeholder="Write objective findings, physical diagnostic observations, and test suggestions..."
                        className="w-full rounded-xl border border-slate-200 py-3 px-4 text-xs outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 resize-none font-sans"
                      />
                    </div>

                    {/* Prescription Builder */}
                    <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                      <span className="text-xs font-bold text-slate-700 block mb-3 uppercase tracking-wider">Pharmacy Rx Builder</span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Select Medicine</label>
                          <select
                            value={prescribedMedId}
                            onChange={(e) => setPrescribedMedId(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-3 text-xs outline-none"
                          >
                            <option value="">-- Choose medication --</option>
                            {medicines.map(m => (
                              <option key={m.id} value={m.id} disabled={m.stock <= 0}>
                                {m.name} ({m.stock} remaining) {m.stock <= m.minStockLimit ? '⚠️ Low' : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Quantity</label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min="1"
                              value={prescribedQuantity}
                              onChange={(e) => setPrescribedQuantity(e.target.value)}
                              className="w-16 rounded-lg border border-slate-200 py-1.5 px-2 text-xs text-center"
                            />
                            <button
                              type="button"
                              onClick={handleAddMedicineToPrescription}
                              className="flex-grow rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer active:scale-95"
                            >
                              Add Rx
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Prescribed List Display */}
                      {prescribedList.length > 0 && (
                        <div className="mt-4 p-3 bg-white border border-slate-100 rounded-lg space-y-2">
                          <span className="text-[9px] font-bold text-slate-400 block uppercase">Added Prescriptions</span>
                          <div className="flex flex-wrap gap-1.5">
                            {prescribedList.map((item, i) => (
                              <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 text-[10px] font-bold border border-emerald-100">
                                <Pill className="h-3 w-3" />
                                {item.name} x{item.quantity}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                  </div>

                  {/* EHR Action Controls */}
                  <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-4 justify-between">
                    <button
                      onClick={() => {
                        setShowAdmissionPanel(true);
                        setSelectedBedId('');
                      }}
                      className="rounded-xl border border-rose-200 bg-rose-50/50 text-rose-700 hover:bg-rose-50 px-5 py-3 text-xs font-semibold cursor-pointer flex items-center gap-1.5 active:scale-95 transition-all"
                    >
                      <BedDouble className="h-4 w-4" />
                      Admit to Hospital Ward
                    </button>

                    <button
                      onClick={handleCompleteConsultation}
                      className="rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white px-6 py-3 text-xs font-semibold cursor-pointer shadow-md shadow-emerald-500/10 active:scale-95 transition-all flex items-center gap-1.5"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Mark Consultation Complete
                    </button>
                  </div>

                </div>

              </motion.div>
            ) : (
              <motion.div
                key="no-consultation"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm space-y-4"
              >
                <div className="h-16 w-16 rounded-full bg-emerald-50 text-emerald-500 border border-emerald-100 flex items-center justify-center mx-auto">
                  <Stethoscope className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-950">EHR Practitioner Consultation Bay</h2>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">There is no active patient consultation under your desk. Review the waiting queue and click below to call the next patient.</p>
                </div>

                <button
                  id="btn-doctor-call-next"
                  onClick={handleCallNext}
                  disabled={doctorWaitingList.length === 0}
                  className="rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white px-6 py-3 text-xs font-semibold cursor-pointer disabled:opacity-50 active:scale-95 transition-all inline-flex items-center gap-1.5"
                >
                  Call Next Patient
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* MODAL 1: Admission Success Popup with Dynamic headcounts */}
      <AnimatePresence>
        {showAdmissionSuccessModal && successModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full shadow-2xl mx-4 space-y-4"
            >
              <div className="flex items-center gap-3">
                <span className="p-3 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-2xl">
                  <CheckCircle className="h-6 w-6 animate-bounce" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Patient Admitted Successfully!</h3>
                  <p className="text-xs text-slate-500">Allotted with real-time bed synchronization.</p>
                </div>
              </div>

              <div className="bg-slate-50/80 rounded-2xl border border-slate-100 p-4 text-xs space-y-2 text-slate-700">
                <p><strong>Patient:</strong> {successModalData.patientName}</p>
                <p><strong>Status:</strong> {successModalData.detail}</p>
                
                {successModalData.sector && (
                  <div className="pt-2 border-t border-slate-200/60 mt-2 flex justify-between items-center bg-rose-50/20 p-2 rounded-xl border border-rose-100/60">
                    <span className="font-semibold text-rose-950 uppercase text-[10px] tracking-wider">{successModalData.sector} Census Updated:</span>
                    <span className="font-mono text-sm font-black text-rose-700">
                      {successModalData.prevNum} → {successModalData.newNum} patients
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setShowAdmissionSuccessModal(false);
                  setSuccessModalData(null);
                }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-xs cursor-pointer active:scale-95 transition-all"
              >
                Acknowledge & Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: Rx success popup */}
      <AnimatePresence>
        {showRxSuccessModal && successModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full shadow-2xl mx-4 space-y-4"
            >
              <div className="flex items-center gap-3">
                <span className="p-3 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-2xl">
                  <Pill className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Rx Dispatched successfully!</h3>
                  <p className="text-xs text-slate-500">Pharmacy notification dispatched.</p>
                </div>
              </div>

              <div className="bg-slate-50/80 rounded-2xl border border-slate-100 p-4 text-xs space-y-1 text-slate-700">
                <p><strong>Patient:</strong> {successModalData.patientName}</p>
                <p><strong>Detail:</strong> {successModalData.detail}</p>
              </div>

              <button
                onClick={() => {
                  setShowRxSuccessModal(false);
                  setSuccessModalData(null);
                }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-xs cursor-pointer active:scale-95 transition-all"
              >
                Acknowledge & Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

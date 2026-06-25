import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { Clock, Ticket, AlertTriangle, Sparkles, User, ArrowRight, CheckCircle2, ChevronRight, Activity, Calendar, Award, LogOut, Printer, HeartPulse } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PatientView: React.FC = () => {
  const { patients, registerPatient, currentPatientSession, setCurrentPatientSession, setActiveRole, beds, doctors } = useHospital();
  
  // Registration Form State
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

  // Interactive Ticket Print Animation State
  const [isPrinting, setIsPrinting] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [printedPatient, setPrintedPatient] = useState<any>(null);

  // Manual token lookup state
  const [searchToken, setSearchToken] = useState('');
  const [lookupError, setLookupError] = useState('');

  // AI Predictor Simulation on Symptoms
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

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age || !phone || !symptoms) return;

    // Predefined Emergency Keywords
    const emergencyKeywords = [
      'chest pain',
      'heart attack',
      'unconscious',
      'severe bleeding',
      'stroke',
      'breathing difficulty',
      'accident',
      'seizure',
      'critical injury'
    ];

    const lowerSymptoms = symptoms.toLowerCase();
    const detectedEmergency = emergencyKeywords.some(keyword => lowerSymptoms.includes(keyword));

    let finalPriority: 'Emergency' | 'Senior Citizen' | 'Normal' = 'Normal';
    let finalDept = department;

    setWarningMessage(null);

    if (detectedEmergency) {
      finalPriority = 'Emergency';
      finalDept = 'Emergency';
    } else if (isEmergency) {
      const warnText = "Your symptoms do not appear to be critical. Please proceed through standard OPD evaluation.";
      setWarningMessage(warnText);
      finalPriority = parseInt(age) >= 65 ? 'Senior Citizen' : 'Normal';
      if (finalDept === 'Emergency') {
        finalDept = 'General OPD';
      }
    } else {
      finalPriority = parseInt(age) >= 65 ? 'Senior Citizen' : 'Normal';
    }

    setIsPrinting(true);

    // Short timeout for realistic ticket printing (slightly longer if manual warning is displayed)
    setTimeout(() => {
      const registered = registerPatient({
        name,
        age: parseInt(age),
        gender,
        phone,
        address,
        symptoms,
        department: finalDept,
        priorityCategory: finalPriority,
      });

      setPrintedPatient(registered);
      setIsPrinting(false);
      setShowTicket(true);
    }, isEmergency && !detectedEmergency ? 2500 : 1000);
  };

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const match = patients.find(p => p.tokenNumber.toUpperCase() === searchToken.toUpperCase().trim());
    if (match) {
      setCurrentPatientSession(match);
    } else {
      setLookupError('Token not found. Please verify and try again.');
    }
  };

  // Find position in queue (count patients waiting in the same department ahead of us)
  const getQueuePosition = (patient: any) => {
    if (!patient || patient.status !== 'Waiting') return 0;
    const departmentQueue = patients
      .filter(p => p.department === patient.department && p.status === 'Waiting')
      .sort((a, b) => new Date(a.registerTime).getTime() - new Date(b.registerTime).getTime());
    
    const index = departmentQueue.findIndex(p => p.id === patient.id);
    return index !== -1 ? index + 1 : 1;
  };

  // Get active serving token for department
  const getCurrentlyServing = (dept: string) => {
    const serving = patients.find(p => p.department === dept && p.status === 'In-Consultation');
    return serving ? serving.tokenNumber : 'None';
  };

  return (
    <div id="patient-view-container" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Patient Header */}
      <div className="mb-8 flex flex-wrap justify-between items-center gap-4 border-b border-slate-100 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
            <Activity className="h-3.5 w-3.5" />
            Patient Self-Service Hub
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-2">OPD Check-In & Queue Tracker</h1>
          <p className="text-xs text-slate-500 mt-1">Check into outpatient departments, generate clinical priority tokens, and monitor live wait times.</p>
        </div>

        {currentPatientSession && (
          <button
            onClick={() => setCurrentPatientSession(null)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Check-out Session
          </button>
        )}
      </div>

      {/* 3-Line Smart Features Dashboard Banner */}
      <div className="mb-8 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/50 via-slate-50 to-indigo-50/30 p-5 shadow-sm space-y-4">
        
        {/* Row Header */}
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Award className="h-5 w-5 text-blue-600 animate-pulse" />
          <div>
            <h2 className="text-xs font-black uppercase text-blue-900 tracking-wider">CareFirst Live Services & System Capability Dashboard</h2>
            <p className="text-[10px] text-slate-500">Real-time indicators across clinical queues, bed occupancy management, and smart triaging.</p>
          </div>
        </div>

        {/* LINE 1: Queue Token Tracker */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-white p-3 rounded-xl border border-slate-100">
          <div className="md:col-span-3 flex items-center gap-2">
            <span className="p-1.5 bg-blue-100/60 text-blue-700 rounded-lg text-xs font-bold font-mono">LINE 01</span>
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Live Queue Dispatch</span>
          </div>
          <div className="md:col-span-9 flex flex-wrap gap-2.5">
            <span className="text-[10px] font-semibold text-slate-400 self-center">Currently Serving:</span>
            {['General OPD', 'Cardiology', 'Pediatrics', 'Orthopedics', 'Emergency'].map(dept => {
              const servingToken = getCurrentlyServing(dept);
              return (
                <div key={dept} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100">
                  <span className="text-[9px] font-bold text-slate-500 uppercase">{dept === 'General OPD' ? 'OPD' : dept}:</span>
                  <span className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                    {servingToken !== 'None' ? servingToken : 'None'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* LINE 2: Bed Allocation Tracker (Main Feature) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-white p-3 rounded-xl border border-slate-100">
          <div className="md:col-span-3 flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100/60 text-emerald-700 rounded-lg text-xs font-bold font-mono">LINE 02</span>
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Bed Tracker (Main Feature)</span>
          </div>
          <div className="md:col-span-9 flex flex-wrap gap-3">
            <span className="text-[10px] font-semibold text-slate-400 self-center">Available Wards:</span>
            {[
              { type: 'ICU', label: 'ICU Ward', color: 'text-rose-600 bg-rose-50 border-rose-100', total: 6 },
              { type: 'General', label: 'General Ward', color: 'text-indigo-600 bg-indigo-50 border-indigo-100', total: 12 },
              { type: 'Emergency', label: 'Emergency Ward', color: 'text-red-600 bg-red-50 border-red-100', total: 8 }
            ].map(ward => {
              const available = beds.filter(b => b.type === ward.type && b.status === 'Available').length;
              return (
                <div key={ward.type} className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border ${ward.color}`}>
                  <span className="text-[10px] font-extrabold uppercase">{ward.label}</span>
                  <span className="text-xs font-black font-mono">
                    {available} <span className="text-[10px] font-normal opacity-70">/ {ward.total}</span>
                  </span>
                </div>
              );
            })}
            
            {/* Show User's Bed Number if Admitted */}
            {currentPatientSession?.admittedBedId && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-600 text-white border border-rose-700 animate-pulse ml-auto">
                <span className="text-[10px] font-black uppercase">Your Assigned Bed:</span>
                <span className="text-xs font-black font-mono">{beds.find(b => b.id === currentPatientSession.admittedBedId)?.number || 'ADMITTED'}</span>
              </div>
            )}
          </div>
        </div>

        {/* LINE 3: Dynamic Clinical Triage Status */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-white p-3 rounded-xl border border-slate-100">
          <div className="md:col-span-3 flex items-center gap-2">
            <span className="p-1.5 bg-amber-100/60 text-amber-700 rounded-lg text-xs font-bold font-mono">LINE 03</span>
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Specialist & Triage Availability</span>
          </div>
          <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
              <span>Specialists On Duty: <strong className="text-slate-800 font-mono">{doctors.filter(d => d.status !== 'On Break').length} / 5</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
              <span className="h-2 w-2 rounded-full bg-red-500 shrink-0" />
              <span>ER Response Time: <strong className="text-red-600 font-mono">Instant (2 mins)</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-600 font-medium">
              <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
              <span>AI Symptom Parser: <strong className="text-blue-600 uppercase">ONLINE</strong></span>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Registration or Active Tracker */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            
            {/* Case A: Already Checked-In, show Active Live Tracker */}
            {currentPatientSession ? (
              <motion.div
                key="tracker"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6"
              >
                {/* Active Ticket Ticker Card */}
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-bold text-blue-100 uppercase tracking-wider">Live Active Ticket</span>
                        <h2 className="text-2xl font-black tracking-tight mt-1">{currentPatientSession.name}</h2>
                        <p className="text-xs text-blue-100/80 mt-1">Registered: {new Date(currentPatientSession.registerTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <div className="rounded-xl bg-white/10 px-4 py-3 text-center border border-white/10">
                        <span className="text-[10px] font-extrabold text-blue-100 uppercase block">Your Token</span>
                        <span className="text-xl font-black font-mono tracking-tight">{currentPatientSession.tokenNumber}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                      
                      <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Status</span>
                        <p className={`text-sm font-bold mt-1.5 ${
                          currentPatientSession.status === 'Waiting' ? 'text-amber-500' :
                          currentPatientSession.status === 'In-Consultation' ? 'text-emerald-500 animate-pulse' :
                          currentPatientSession.status === 'Admitted' ? 'text-rose-500' : 'text-blue-500'
                        }`}>
                          {currentPatientSession.status}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Department</span>
                        <p className="text-xs font-bold text-slate-800 mt-1.5 truncate">{currentPatientSession.department}</p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Est. Wait</span>
                        <p className="text-sm font-bold text-slate-800 mt-1.5 font-mono">{currentPatientSession.estimatedWaitTime} min</p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Ahead of You</span>
                        <p className="text-sm font-bold text-slate-800 mt-1.5 font-mono">
                          {currentPatientSession.status === 'Waiting' ? getQueuePosition(currentPatientSession) - 1 : 0}
                        </p>
                      </div>

                    </div>

                    {/* Progress timeline */}
                    <div className="mt-8">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Patient Journey Timeline</h3>
                      <div className="relative flex justify-between items-center px-4">
                        <div className="absolute left-6 right-6 top-1/2 h-0.5 bg-slate-100 -translate-y-1/2 -z-10" />
                        
                        {/* Step 1 */}
                        <div className="flex flex-col items-center">
                          <div className="h-6 w-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">1</div>
                          <span className="text-[10px] font-semibold text-slate-600 mt-1.5">Check-In</span>
                        </div>

                        {/* Step 2 */}
                        <div className="flex flex-col items-center">
                          <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            currentPatientSession.status !== 'Waiting' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
                          }`}>2</div>
                          <span className="text-[10px] font-semibold text-slate-600 mt-1.5">Triage</span>
                        </div>

                        {/* Step 3 */}
                        <div className="flex flex-col items-center">
                          <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            ['In-Consultation', 'Completed', 'Admitted'].includes(currentPatientSession.status) ? 'bg-blue-600 text-white animate-pulse' : 'bg-slate-200 text-slate-500'
                          }`}>3</div>
                          <span className="text-[10px] font-semibold text-slate-600 mt-1.5">Consultation</span>
                        </div>

                        {/* Step 4 */}
                        <div className="flex flex-col items-center">
                          <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            ['Completed', 'Admitted'].includes(currentPatientSession.status) ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
                          }`}>4</div>
                          <span className="text-[10px] font-semibold text-slate-600 mt-1.5">Disposition</span>
                        </div>

                      </div>
                    </div>

                    {/* Action recommendations based on state */}
                    <div className="mt-8 border-t border-slate-100 pt-6">
                      {currentPatientSession.status === 'Waiting' && (
                        <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 flex items-start gap-3">
                          <Clock className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-xs font-bold text-amber-800">Please remain in the {currentPatientSession.department} waiting zone</h4>
                            <p className="text-[11px] text-amber-700 mt-1 leading-relaxed">
                              You are currently at position #{getQueuePosition(currentPatientSession)} in queue. Currently serving token is <strong className="font-mono">{getCurrentlyServing(currentPatientSession.department)}</strong>. We will notify you once Dr. {currentPatientSession.doctorName || 'is ready'} calls your number.
                            </p>
                          </div>
                        </div>
                      )}

                      {currentPatientSession.status === 'In-Consultation' && (
                        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 flex items-start gap-3">
                          <Activity className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5 animate-pulse" />
                          <div>
                            <h4 className="text-xs font-bold text-emerald-800">Your number is active!</h4>
                            <p className="text-[11px] text-emerald-700 mt-1 leading-relaxed">
                              Please proceed immediately to <strong>{currentPatientSession.doctorName ? 'Dr. ' + currentPatientSession.doctorName : 'your designated room'}</strong>. Dr. Chen/Jenkins is expecting you for assessment.
                            </p>
                          </div>
                        </div>
                      )}

                      {currentPatientSession.status === 'Admitted' && (
                        <div className="bg-red-50 rounded-xl p-4 border border-red-100 flex items-start gap-3">
                          <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-xs font-bold text-red-800">Admitted to Ward</h4>
                            <p className="text-[11px] text-red-700 mt-1 leading-relaxed">
                              You have been admitted to the <strong>{currentPatientSession.admittedWard}</strong>. Bed ID: <strong>{currentPatientSession.admittedBedId?.replace('bed-', '').toUpperCase()}</strong>. General nursing staff is monitoring you.
                            </p>
                          </div>
                        </div>
                      )}

                      {currentPatientSession.status === 'Completed' && (
                        <div className="bg-blue-50 rounded-xl p-5 border border-blue-100 space-y-4">
                          <div className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                            <div>
                              <h4 className="text-xs font-bold text-blue-900">Consultation Complete</h4>
                              <p className="text-[11px] text-blue-700 mt-1">Your appointment is finalized. Please review the doctor\'s notes and prescriptions below.</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            <div className="rounded-lg bg-white p-3 border border-blue-50">
                              <span className="text-[10px] font-bold text-slate-400 block uppercase">Consultation Notes</span>
                              <p className="text-xs text-slate-700 mt-1 leading-relaxed italic">
                                "{currentPatientSession.consultationNotes || 'Routine inspection completed. No critical indicators.'}"
                              </p>
                            </div>
                            <div className="rounded-lg bg-white p-3 border border-blue-50">
                              <span className="text-[10px] font-bold text-slate-400 block uppercase">Rx Prescriptions</span>
                              <p className="text-xs text-emerald-700 mt-1 font-mono leading-relaxed">
                                {currentPatientSession.prescription || 'No medications prescribed.'}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              </motion.div>
            ) : (
              /* Case B: Show Registration Check-In Form */
              <motion.div
                key="register-form"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-6">
                  <span className="p-2 bg-blue-50 rounded-xl text-blue-600 border border-blue-100">
                    <Ticket className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Patient Intake Triage Form</h3>
                    <p className="text-xs text-slate-400">Fill in details. AI predicts clinical severity and estimates wait times instantly.</p>
                  </div>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Elizabeth Bennett"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 py-2.5 px-4 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Phone Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="+1 (555) 123-4567"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 py-2.5 px-4 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Age</label>
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="35"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 py-2.5 px-4 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Gender</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Department</label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                      >
                        <option value="General OPD">General OPD</option>
                        <option value="Cardiology">Cardiology</option>
                        <option value="Pediatrics">Pediatrics</option>
                        <option value="Orthopedics">Orthopedics</option>
                        <option value="Emergency">Emergency</option>
                      </select>
                    </div>
                  </div>

                  {/* Residential Address Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Residential Address</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Apartment 4B, 101 Pine St, Cityville"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 px-4 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Primary Symptoms</label>
                    <textarea
                      required
                      rows={2}
                      placeholder="e.g. sharp localized back pain, high fever of 102F, severe nausea, dizzy"
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 px-4 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 resize-none"
                    />
                  </div>

                  {/* Emergency Triage Toggle */}
                  <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-rose-100 bg-rose-50/20">
                    <input
                      type="checkbox"
                      id="patient-emergency-flag"
                      checked={isEmergency}
                      onChange={(e) => setIsEmergency(e.target.checked)}
                      className="h-4.5 w-4.5 rounded border-rose-300 text-rose-600 focus:ring-rose-500/20 cursor-pointer"
                    />
                    <div className="cursor-pointer select-none" onClick={() => setIsEmergency(!isEmergency)}>
                      <label htmlFor="patient-emergency-flag" className="block text-xs font-bold text-rose-900 cursor-pointer">
                        This is an Emergency (Severe Symptoms)
                      </label>
                      <span className="text-[9px] text-rose-600 leading-tight block">
                        Will be automatically triaged to Emergency Queue if keywords are matched.
                      </span>
                    </div>
                  </div>

                  {/* Warning Messages Banner */}
                  {warningMessage && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-[11px] font-medium flex gap-2"
                    >
                      <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                      <div>
                        <strong className="block text-xs font-bold text-amber-900 uppercase">Non-Critical Symptoms Warning</strong>
                        {warningMessage}
                      </div>
                    </motion.div>
                  )}

                  {/* AI Prediction preview */}
                  {aiTriage && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl border border-blue-100 bg-blue-50/50 p-4"
                    >
                      <div className="flex items-center gap-1.5 mb-1.5 text-xs font-extrabold text-blue-700">
                        <Sparkles className="h-4 w-4 text-blue-600 animate-pulse" />
                        AI Intelligent Triage Analysis
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-2">
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">Predicted Wait Time</p>
                          <p className="text-sm font-black text-slate-800">{aiTriage.wait}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">Priority Rating</p>
                          <p className={`text-sm font-black ${
                            aiTriage.level === 'Emergency' ? 'text-red-500' :
                            aiTriage.level === 'Senior Citizen' ? 'text-amber-500' : 'text-emerald-500'
                          }`}>{aiTriage.level}</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-2 font-medium">{aiTriage.desc}</p>
                    </motion.div>
                  )}

                  <button
                    type="submit"
                    disabled={isPrinting}
                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 py-3 text-xs font-semibold text-white cursor-pointer hover:shadow-md active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    {isPrinting ? (
                      <>
                        <Clock className="h-4 w-4 animate-spin" />
                        Simulating Thermal Ticket Print...
                      </>
                    ) : (
                      <>
                        Generate Priority Ticket
                        <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: Static Queue / Ticket Generator or Manual Lookup */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Print Animation Area */}
          <AnimatePresence>
            {showTicket && printedPatient && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 flex flex-col items-center justify-center text-center relative"
              >
                <div className="absolute top-2 right-2">
                  <button
                    onClick={() => setShowTicket(false)}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600"
                  >
                    Close [X]
                  </button>
                </div>

                <div className="bg-white p-6 max-w-[280px] w-full rounded-lg shadow-md border border-slate-100 text-left relative font-mono text-xs text-slate-800 space-y-4">
                  <div className="border-b border-dashed border-slate-200 pb-3 text-center">
                    <h3 className="text-sm font-bold tracking-tight text-slate-900 uppercase">CareFirst Clinic</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">OPD Outpatient Check-In</p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] text-slate-400 uppercase">Patient ID</p>
                    <p className="font-bold text-slate-900 truncate">{printedPatient.name}</p>
                    <p className="text-[10px] text-slate-400">Age: {printedPatient.age} | Gender: {printedPatient.gender}</p>
                  </div>

                  <div className="space-y-1.5 border-t border-dashed border-slate-200 pt-3">
                    <p className="text-[10px] text-slate-400 uppercase">Consulting Dept</p>
                    <p className="font-bold text-slate-900">{printedPatient.department}</p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center space-y-1">
                    <p className="text-[9px] text-slate-400 uppercase">Triage Token Number</p>
                    <p className="text-2xl font-black text-slate-900 tracking-tight">{printedPatient.tokenNumber}</p>
                    <p className={`text-[9px] font-black uppercase ${
                      printedPatient.priorityCategory === 'Emergency' ? 'text-red-500' :
                      printedPatient.priorityCategory === 'Senior Citizen' ? 'text-amber-500' : 'text-blue-500'
                    }`}>{printedPatient.priorityCategory} Priority</p>
                  </div>

                  <div className="space-y-1 text-center">
                    <p className="text-[9px] text-slate-400 uppercase">Approx wait time</p>
                    <p className="text-xs font-bold text-slate-800">{printedPatient.estimatedWaitTime} Minutes</p>
                    <p className="text-[9px] text-slate-400">Queue position: #{getQueuePosition(printedPatient)}</p>
                  </div>

                  {/* Mock Barcode */}
                  <div className="pt-3 border-t border-dashed border-slate-200 flex flex-col items-center">
                    <div className="h-8 w-full bg-[repeating-linear-gradient(90deg,theme(colors.slate.900),theme(colors.slate.900)_3px,transparent_3px,transparent_6px)]" />
                    <span className="text-[9px] text-slate-400 font-mono tracking-widest mt-1.5">*{printedPatient.id.substring(2, 10)}*</span>
                  </div>

                  <button
                    onClick={() => {
                      setCurrentPatientSession(printedPatient);
                      setShowTicket(false);
                    }}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-semibold py-2 rounded-lg cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Printer className="h-3 w-3" />
                    Load Active Tracking
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Manual Token Lookup Panel */}
          {!currentPatientSession && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Load Existing Patient Token</h4>
              <form onSubmit={handleLookup} className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="e.g. SNR-101 or OPD-103"
                  value={searchToken}
                  onChange={(e) => setSearchToken(e.target.value)}
                  className="flex-grow rounded-xl border border-slate-200 py-2 px-3 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 font-mono font-bold tracking-wider"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 text-xs font-semibold cursor-pointer transition-all active:scale-95"
                >
                  Track Token
                </button>
              </form>
              {lookupError && <p className="text-[10px] text-red-500 mt-2 font-medium">{lookupError}</p>}
            </div>
          )}

          {/* Helpful Tips Card */}
          <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-5 space-y-3.5">
            <h4 className="text-xs font-extrabold text-blue-900 uppercase tracking-wide flex items-center gap-1">
              <Sparkles className="h-4 w-4 text-blue-600 animate-pulse" />
              Triage Priority Rules
            </h4>
            <div className="space-y-3 text-[11px] text-slate-600 leading-normal">
              <div className="flex gap-2">
                <div className="h-2 w-2 rounded-full bg-red-500 shrink-0 mt-1.5" />
                <p>
                  <strong className="text-slate-800 font-bold">Emergency (ER)</strong>: Direct chest pain, heavy trauma, stroke, breathing failure. Immediate priority bypass, bypasses OPD queue, instant 2-min triage.
                </p>
              </div>
              <div className="flex gap-2">
                <div className="h-2 w-2 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                <p>
                  <strong className="text-slate-800 font-bold">Seniors (SNR)</strong>: Age 65+ automatically designated SNR. Placed higher in the queue list with reduced wait times (~8-10 mins).
                </p>
              </div>
              <div className="flex gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                <p>
                  <strong className="text-slate-800 font-bold">Normal (OPD)</strong>: Regular consultations, minor physical complaints, follow-ups. Standard queues.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

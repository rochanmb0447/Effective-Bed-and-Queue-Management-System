import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { Shield, Stethoscope, Clipboard, User, Lock, Mail, Phone, ChevronRight, ArrowLeft, HeartPulse, Sparkles, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const { setActiveRole, registerPatient, setIsLoggedIn, setLoggedInRole } = useHospital();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'> (initialMode);
  const [selectedRole, setSelectedRole] = useState<'admin' | 'doctor' | 'receptionist' | 'patient'>(() => {
    const preselected = localStorage.getItem('hospital_preselected_role');
    if (preselected && ['admin', 'doctor', 'receptionist', 'patient'].includes(preselected)) {
      localStorage.removeItem('hospital_preselected_role'); // Clear after use
      return preselected as any;
    }
    return 'patient';
  });
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [symptoms, setSymptoms] = useState('');
  const [department, setDepartment] = useState('General OPD');
  const [isEmergency, setIsEmergency] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Auto-fill credentials in Demo Mode
  React.useEffect(() => {
    if (mode === 'login') {
      if (selectedRole === 'patient') {
        setEmail('patient@carefirst.com');
        setPassword('patient123');
      } else if (selectedRole === 'doctor') {
        setEmail('doctor@carefirst.com');
        setPassword('doctor123');
      } else if (selectedRole === 'receptionist') {
        setEmail('receptionist@carefirst.com');
        setPassword('receptionist123');
      } else if (selectedRole === 'admin') {
        setEmail('admin@carefirst.com');
        setPassword('admin123');
      }
    }
  }, [selectedRole, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'forgot') {
      setMessage({ text: 'Password reset link has been dispatched to your email.', type: 'success' });
      return;
    }

    if (mode === 'signup' && selectedRole === 'patient') {
      // Patient self-registration directly registers them in the system!
      if (!fullName || !age || !phone || !symptoms) {
        setMessage({ text: 'Please complete all required fields for patient check-in.', type: 'error' });
        return;
      }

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
        // Automatically routed to Emergency Queue with Emergency Priority Token
        finalPriority = 'Emergency';
        finalDept = 'Emergency';
      } else if (isEmergency) {
        // Manual Emergency check but no keywords found: Warn and proceed with Normal queue
        const warnText = "Your symptoms do not appear to be critical. Please proceed through standard OPD evaluation.";
        setWarningMessage(warnText);
        setMessage({ text: warnText, type: 'error' });
        
        finalPriority = parseInt(age) >= 65 ? 'Senior Citizen' : 'Normal';
        if (finalDept === 'Emergency') {
          finalDept = 'General OPD';
        }
        
        // Let user see the warning and register in normal queue
        setTimeout(() => {
          const patient = registerPatient({
            name: fullName,
            age: parseInt(age) || 30,
            gender,
            phone,
            address,
            symptoms,
            department: finalDept,
            priorityCategory: finalPriority,
          });
          setMessage({ text: `Welcome, ${fullName}! Your Patient Token is ${patient.tokenNumber} (Normal Queue).`, type: 'success' });
          setTimeout(() => {
            setIsLoggedIn(true);
            setLoggedInRole('patient');
            setActiveRole('patient');
          }, 1500);
        }, 3000);
        return;
      } else {
        // Standard OPD flow
        finalPriority = parseInt(age) >= 65 ? 'Senior Citizen' : 'Normal';
      }

      const patient = registerPatient({
        name: fullName,
        age: parseInt(age) || 30,
        gender,
        phone,
        address,
        symptoms,
        department: finalDept,
        priorityCategory: finalPriority,
      });

      const routeText = detectedEmergency 
        ? `Emergency Priority detected! Routed to Emergency Queue. Token: ${patient.tokenNumber}`
        : `Welcome, ${fullName}! Your Patient Token is ${patient.tokenNumber}.`;

      setMessage({ text: routeText, type: 'success' });
      setTimeout(() => {
        setIsLoggedIn(true);
        setLoggedInRole('patient');
        setActiveRole('patient');
      }, 1800);
      return;
    }

    // Standard simulation login
    setMessage({ text: `Authenticating as ${selectedRole}...`, type: 'success' });
    setTimeout(() => {
      setIsLoggedIn(true);
      setLoggedInRole(selectedRole);
      setActiveRole(selectedRole);
    }, 1000);
  };

  const rolesList = [
    { id: 'patient', label: 'Patient', desc: 'Self registration & token tracker', icon: User, color: 'border-blue-200 text-blue-600 bg-blue-50/50' },
    { id: 'doctor', label: 'Doctor', desc: 'Consultations & prescriptions', icon: Stethoscope, color: 'border-emerald-200 text-emerald-600 bg-emerald-50/50' },
    { id: 'receptionist', label: 'Receptionist', desc: 'Patient intake & token queues', icon: Clipboard, color: 'border-cyan-200 text-cyan-600 bg-cyan-50/50' },
    { id: 'admin', label: 'Administrator', desc: 'Full hospital & bed management', icon: Shield, color: 'border-indigo-200 text-indigo-600 bg-indigo-50/50' },
  ];

  return (
    <div id="auth-container" className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50/50 px-4 py-12 sm:px-6 lg:px-8 relative">
      <div className="absolute top-1/4 left-1/4 -z-10 h-64 w-64 rounded-full bg-blue-100/30 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-64 w-64 rounded-full bg-emerald-100/30 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white shadow-xl overflow-hidden"
      >
        
        {/* Card Header Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center relative">
          <button
            onClick={() => setActiveRole('landing')}
            className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-xs font-semibold text-blue-100 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </button>

          <div className="flex justify-center mb-1">
            <HeartPulse className="h-8 w-8 text-blue-100 animate-pulse" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">
            {mode === 'login' ? 'CareFirst Portal Sign In' : mode === 'signup' ? 'Patient Check-In Registration' : 'Password Recovery'}
          </h2>
          <p className="text-xs text-blue-100/90 mt-1 font-medium tracking-wide">enriching lives at an affordable cost</p>
        </div>

        {/* Inner Content */}
        <div className="p-8">
          
          {message && (
            <div className={`mb-6 p-4 rounded-xl text-xs font-semibold border ${
              message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* 1. Role Selection Grid (Shown only for Login / Register) */}
            {mode !== 'forgot' && (
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Select User Account Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {rolesList.map((r) => {
                    const Icon = r.icon;
                    const isSelected = selectedRole === r.id;
                    return (
                      <button
                        type="button"
                        key={r.id}
                        id={`auth-role-${r.id}`}
                        onClick={() => {
                          setSelectedRole(r.id as any);
                          // Patient register has dynamic form fields
                          if (r.id !== 'patient' && mode === 'signup') {
                            setMode('login'); // Only patients can signup self
                          }
                        }}
                        className={`flex flex-col text-left p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600/30'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`p-1.5 rounded-lg border ${r.color}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          {isSelected && <div className="h-2 w-2 rounded-full bg-blue-600" />}
                        </div>
                        <span className="text-xs font-bold text-slate-800 mt-2.5">{r.label}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5 leading-snug">{r.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Form Fields based on state */}
            {mode === 'forgot' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Registered Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="e.g. nurse.smith@hospital.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                    />
                  </div>
                </div>
              </div>
            ) : mode === 'login' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Access Email / ID</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. staff@hospital.com or patient@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Security Password</label>
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                    />
                  </div>
                </div>

                {/* Remember Me Toggle */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-600 select-none cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
                    />
                    Remember Me
                  </label>
                </div>

                {/* Auto-fill Credentials Helper card */}
                <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/40 mt-2">
                  <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Key className="h-3.5 w-3.5 text-blue-600" />
                    Demo Security Credentials
                  </p>
                  <p className="text-[10px] text-slate-500 leading-normal mb-2">
                    We've automatically pre-filled and synchronized your credentials for the selected <strong className="text-blue-700 font-semibold uppercase">{selectedRole}</strong> role:
                  </p>
                  <div className="grid grid-cols-2 gap-3 text-xs bg-white/75 p-2 rounded-lg border border-blue-50 font-mono">
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase">Username/Email</span>
                      <span className="text-slate-800 font-bold truncate block">{email}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block uppercase">Password</span>
                      <span className="text-slate-800 font-bold block">{password}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Patient Signup Form - Full details captured */
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Patient Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Eleanor Vance"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Contact Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="tel"
                        required
                        placeholder="+1 (555) 000-0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 py-3 pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Age</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      placeholder="45"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Residential Address Field */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Residential Address</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 123 Care Street, Cityville"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Department</label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                    >
                      <option value="General OPD">General OPD</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Emergency">Emergency Room</option>
                    </select>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 border border-blue-100 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-blue-600 animate-pulse shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-blue-700 uppercase">AI Smart Triage</p>
                      <p className="text-[9px] text-blue-600 leading-normal">System predicts department queues & recommended priorities automatically.</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Primary Symptoms / Reason for Intake</label>
                  <textarea
                    required
                    placeholder="Describe symptoms (e.g. acute central chest pain, radiating to left arm...)"
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    rows={2}
                    className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 resize-none"
                  />
                </div>

                {/* Emergency Flag Checkbox */}
                <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-rose-100 bg-rose-50/30">
                  <input
                    type="checkbox"
                    id="is-emergency-flag"
                    checked={isEmergency}
                    onChange={(e) => setIsEmergency(e.target.checked)}
                    className="h-5 w-5 rounded border-rose-300 text-rose-600 focus:ring-rose-500/20 cursor-pointer"
                  />
                  <div className="cursor-pointer select-none" onClick={() => setIsEmergency(!isEmergency)}>
                    <label htmlFor="is-emergency-flag" className="block text-xs font-bold text-rose-800 cursor-pointer">
                      Mark as Emergency Check-In
                    </label>
                    <span className="text-[9px] text-rose-600 leading-tight block">
                      Enables manual bypass requesting. AI system will evaluate symptoms for validation.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Action Button */}
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 py-3 text-sm font-semibold text-white cursor-pointer hover:shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {mode === 'forgot' ? (
                <>
                  <Key className="h-4 w-4" />
                  Dispatch Reset Code
                </>
              ) : mode === 'login' ? (
                <>
                  Enter System
                  <ChevronRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Generate Priority Token & Check-In
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>

          </form>

          {/* Footer switches */}
          <div className="mt-8 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
            {mode === 'forgot' ? (
              <p>
                Recalled your security code?{' '}
                <button onClick={() => setMode('login')} className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer">
                  Go Back to Login
                </button>
              </p>
            ) : mode === 'login' ? (
              <div className="space-y-2">
                {selectedRole === 'patient' && (
                  <p>
                    New patient seeking care?{' '}
                    <button onClick={() => setMode('signup')} className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer">
                      Self Check-In Here
                    </button>
                  </p>
                )}
                <p>
                  Demo credentials: Use any email and password combination.
                </p>
              </div>
            ) : (
              <p>
                Already possess a patient token?{' '}
                <button onClick={() => setMode('login')} className="font-semibold text-blue-600 hover:text-blue-700 cursor-pointer">
                  Patient Portal Login
                </button>
              </p>
            )}
          </div>

        </div>

      </motion.div>
    </div>
  );
};

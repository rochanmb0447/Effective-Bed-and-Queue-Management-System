import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { Shield, Stethoscope, User, Lock, Mail, Phone, ChevronRight, ArrowLeft, HeartPulse, Sparkles, Key, Pill } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const { setActiveRole, registerPatient, setIsLoggedIn, setLoggedInRole, setCurrentPatientSession } = useHospital();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [selectedRole, setSelectedRole] = useState<'admin' | 'doctor' | 'pharmacy' | 'patient'>(() => {
    const preselected = localStorage.getItem('hospital_preselected_role');
    if (preselected && ['admin', 'doctor', 'pharmacy', 'patient'].includes(preselected)) {
      localStorage.removeItem('hospital_preselected_role');
      return preselected as any;
    }
    return 'patient';
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  React.useEffect(() => {
    if (mode === 'login') {
      if (selectedRole === 'patient') {
        setEmail('patient@carefirst.com');
        setPassword('patient123');
      } else if (selectedRole === 'doctor') {
        setEmail('doctor@carefirst.com');
        setPassword('doctor123');
      } else if (selectedRole === 'pharmacy') {
        setEmail('pharmacy@carefirst.com');
        setPassword('pharmacy123');
      } else if (selectedRole === 'admin') {
        setEmail('admin@carefirst.com');
        setPassword('admin123');
      }
    }
  }, [selectedRole, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'forgot') {
      setMessage({ text: 'Password reset link sent to your email.', type: 'success' });
      return;
    }

    if (mode === 'signup' && selectedRole === 'patient') {
      if (!fullName || !phone || !symptoms) {
        setMessage({ text: 'Please enter your name, phone and symptoms to continue.', type: 'error' });
        return;
      }

      const patient = registerPatient({
        name: fullName,
        age: parseInt(age) || 30,
        gender: 'Male',
        phone,
        address: '',
        symptoms,
        department: 'General OPD',
        priorityCategory: 'Normal',
      });

      setCurrentPatientSession(patient);
      setMessage({ text: `Welcome ${fullName}. Your token is ${patient.tokenNumber}.`, type: 'success' });
      setTimeout(() => {
        setIsLoggedIn(true);
        setLoggedInRole('patient');
        setActiveRole('patient');
      }, 1000);
      return;
    }

    setMessage({ text: `Signing in as ${selectedRole}...`, type: 'success' });
    setTimeout(() => {
      setIsLoggedIn(true);
      setLoggedInRole(selectedRole);
      setActiveRole(selectedRole);
    }, 800);
  };

  const rolesList = [
    { id: 'patient', label: 'Patient', desc: 'Quick check-in', icon: User, color: 'border-blue-200 text-blue-600 bg-blue-50/60' },
    { id: 'doctor', label: 'Doctor', desc: 'Consultations', icon: Stethoscope, color: 'border-emerald-200 text-emerald-600 bg-emerald-50/60' },
    { id: 'pharmacy', label: 'Pharmacy', desc: 'Orders & stock', icon: Pill, color: 'border-cyan-200 text-cyan-600 bg-cyan-50/60' },
    { id: 'admin', label: 'Admin', desc: 'Hospital control', icon: Shield, color: 'border-indigo-200 text-indigo-600 bg-indigo-50/60' },
  ];

  return (
    <div id="auth-container" className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50/50 px-4 py-12 sm:px-6 lg:px-8 relative">
      <div className="absolute top-1/4 left-1/4 -z-10 h-56 w-56 rounded-full bg-blue-100/30 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-56 w-56 rounded-full bg-emerald-100/30 blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-center text-white">
          <button onClick={() => setActiveRole('landing')} className="absolute left-4 top-6 flex items-center gap-1.5 text-xs font-semibold text-blue-100 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Home
          </button>
          <div className="mb-2 flex justify-center">
            <HeartPulse className="h-8 w-8 text-blue-100" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">CareFirst Hospital Portal</h2>
          <p className="mt-1 text-xs text-blue-100/90">Simple, secure access for patients and care teams</p>
        </div>

        <div className="p-7">
          {message && (
            <div className={`mb-5 rounded-xl border p-3 text-xs font-semibold ${message.type === 'success' ? 'border-emerald-100 bg-emerald-50 text-emerald-700' : 'border-red-100 bg-red-50 text-red-700'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode !== 'forgot' && (
              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Choose role</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {rolesList.map((role) => {
                    const Icon = role.icon;
                    const isSelected = selectedRole === role.id;
                    return (
                      <button key={role.id} type="button" onClick={() => {
                        setSelectedRole(role.id as any);
                        if (role.id !== 'patient' && mode === 'signup') setMode('login');
                      }} className={`rounded-xl border p-3 text-left transition-all ${isSelected ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600/20' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}>
                        <div className={`mb-2 inline-flex rounded-lg border p-1.5 ${role.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="text-xs font-semibold text-slate-800">{role.label}</div>
                        <div className="text-[10px] text-slate-400">{role.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === 'forgot' ? (
              <div className="space-y-3">
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input type="email" required placeholder="you@hospital.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                  </div>
                </div>
              </div>
            ) : mode === 'login' ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Access email or ID</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input type="text" required placeholder="staff@hospital.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Full name</label>
                  <input type="text" required placeholder="Eleanor Vance" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input type="tel" required placeholder="+1 555 000 0000" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-200 py-3 pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Age</label>
                    <input type="number" placeholder="35" value={age} onChange={(e) => setAge(e.target.value)} className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">What brings you in today?</label>
                  <textarea required rows={2} placeholder="Briefly describe your symptoms" value={symptoms} onChange={(e) => setSymptoms(e.target.value)} className="w-full resize-none rounded-xl border border-slate-200 py-3 px-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30" />
                </div>
                <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-xs text-blue-700">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold"><Sparkles className="h-3.5 w-3.5" /> Smart check-in</div>
                  <div>Your basic details will be used to create a simple visit summary for your portal.</div>
                </div>
              </div>
            )}

            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-semibold text-white transition-all hover:from-blue-700 hover:to-indigo-700">
              {mode === 'forgot' ? (<><Key className="h-4 w-4" />Send reset</>) : mode === 'login' ? (<>Continue <ChevronRight className="h-4 w-4" /></>) : (<>Create visit <ChevronRight className="h-4 w-4" /></>)}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            {mode === 'forgot' ? (
              <button onClick={() => setMode('login')} className="font-semibold text-blue-600">Back to sign in</button>
            ) : mode === 'login' ? (
              <div className="space-y-2">
                {selectedRole === 'patient' && <button onClick={() => setMode('signup')} className="font-semibold text-blue-600">New patient? Start check-in</button>}
                <button type="button" onClick={() => setMode('forgot')} className="block w-full font-semibold text-blue-600">Forgot password?</button>
              </div>
            ) : (
              <button onClick={() => setMode('login')} className="font-semibold text-blue-600">Already have an account? Sign in</button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
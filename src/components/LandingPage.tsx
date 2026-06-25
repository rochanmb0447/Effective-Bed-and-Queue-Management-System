import React from 'react';
import { useHospital } from '../context/HospitalContext';
import { ShieldAlert, Users, Bed, Stethoscope, Clock, Shield, Sparkles, Clipboard, Pill, ArrowRight, Zap, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export const LandingPage: React.FC = () => {
  const { activeRole, setActiveRole, beds, doctors, patients, isLoggedIn, loggedInRole, logout } = useHospital();

  // Dynamic calculations for stats
  const totalPatients = patients.length + 54; // Base + current
  const availableBeds = beds.filter(b => b.status === 'Available').length;
  const doctorsOnDuty = doctors.filter(d => d.status !== 'On Break').length;
  
  const waitingPatients = patients.filter(p => p.status === 'Waiting');
  const avgWaitTime = waitingPatients.length > 0 
    ? Math.round(waitingPatients.reduce((sum, p) => sum + p.estimatedWaitTime, 0) / waitingPatients.length)
    : 12;

  const features = [
    {
      title: 'Real-time Queue Monitoring',
      description: 'Dynamic patient token tracking with emergency priority sorting, estimated wait times, and visual color cues.',
      icon: Clock,
      color: 'bg-blue-50 text-blue-600 border-blue-100',
    },
    {
      title: 'Smart Bed Allocation',
      description: 'Full visual grid layouts of ICU, General, and Emergency wards. Allocate, monitor, or clean beds with one tap.',
      icon: Bed,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      title: 'Doctor Consultation Triage',
      description: 'Electronic health record (EHR) prescription builder, consultation notes, and live integration with pharmacy stocks.',
      icon: Stethoscope,
      color: 'bg-purple-50 text-purple-600 border-purple-100',
    },
    {
      title: 'AI Priority Prediction',
      description: 'Continuous severity assessment of incoming symptoms, recommending priority levels and predicting congestion.',
      icon: Sparkles,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    },
    {
      title: 'Medicine Inventory Sync',
      description: 'Visual alert grids for pharmacy supplies. Automatic deduction of stock levels when prescriptions are finalized.',
      icon: Pill,
      color: 'bg-amber-50 text-amber-600 border-amber-100',
    },
    {
      title: 'Full-Stack Integration',
      description: 'Single-source-of-truth state. Changes in Patient registration instantly cascade into Doctor and Bed views.',
      icon: Zap,
      color: 'bg-rose-50 text-rose-600 border-rose-100',
    },
  ];

  return (
    <div id="landing-container" className="min-h-screen bg-slate-50/50">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-24">
        {/* Glow decoration */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.blue.50),white)] opacity-70" />
        <div className="absolute top-0 right-1/4 -z-10 h-72 w-72 rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 px-3.5 py-1.5 text-xs font-semibold text-blue-700 mb-6"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Empowering Modern Clinical Care
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl max-w-3xl mx-auto"
          >
            Smart Queueing and{' '}
            <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
              Bed Management
            </span>{' '}
            System
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed"
          >
            Optimize clinical workflows, automate bed occupancy tracking, minimize emergency room bottlenecks, and predict symptom severity with a single, intelligent portal.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-10 flex flex-wrap justify-center gap-4"
          >
            <button
              id="btn-landing-register"
              onClick={() => {
                if (isLoggedIn && loggedInRole === 'patient') {
                  setActiveRole('patient');
                } else {
                  if (isLoggedIn) logout();
                  setActiveRole('signup');
                }
              }}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/10 cursor-pointer hover:shadow-lg hover:shadow-blue-500/20 active:scale-95 transition-all"
            >
              Patient Self-Checkin
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              id="btn-landing-admin"
              onClick={() => {
                document.getElementById('role-selection-portal')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-6 py-3 text-sm font-semibold text-slate-700 cursor-pointer shadow-sm active:scale-95 transition-all"
            >
              Enter Dashboard Portal
            </button>
          </motion.div>
        </div>
      </section>

      {/* Real-time Statistics Cards */}
      <section className="py-8 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Patients Today</p>
              <h3 className="text-2xl font-bold text-slate-950 font-mono mt-0.5">{totalPatients}</h3>
              <p className="text-[10px] font-medium text-emerald-500 mt-0.5">↑ 12% vs yesterday</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Bed className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Available Beds</p>
              <h3 className="text-2xl font-bold text-slate-950 font-mono mt-0.5">{availableBeds} <span className="text-xs font-normal text-slate-400">/ 26</span></h3>
              <p className="text-[10px] font-medium text-blue-500 mt-0.5">ICU, General & ER active</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Stethoscope className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Doctors Active</p>
              <h3 className="text-2xl font-bold text-slate-950 font-mono mt-0.5">{doctorsOnDuty} <span className="text-xs font-normal text-slate-400">/ 5</span></h3>
              <p className="text-[10px] font-medium text-indigo-500 mt-0.5">4 Departments active</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Avg Waiting Time</p>
              <h3 className="text-2xl font-bold text-slate-950 font-mono mt-0.5">{avgWaitTime} <span className="text-xs font-normal text-slate-400">mins</span></h3>
              <p className="text-[10px] font-medium text-purple-500 mt-0.5">AI dynamic triage priority</p>
            </div>
          </div>

        </div>
      </section>

      {/* Role Selection Portal Section */}
      <section id="role-selection-portal" className="py-16 bg-white border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 mb-3 uppercase tracking-wider">
              Secure Gateways
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              CareFirst Digital Portal Access
            </h2>
            <p className="mt-2 text-sm text-slate-500 font-medium">
              enriching lives at an affordable cost
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Please select your specific clinical role or profile card below to proceed to the secure credentials login screen.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { id: 'patient', label: 'Patient Portal', desc: 'Check in, get real-time tokens, and monitor wait times', icon: Users, color: 'hover:border-blue-500 hover:ring-blue-500/10 text-blue-600 bg-blue-50/50 border-blue-100' },
              { id: 'doctor', label: 'Doctor Workspace', desc: 'Call patients, write clinical notes, and manage prescriptions', icon: Stethoscope, color: 'hover:border-emerald-500 hover:ring-emerald-500/10 text-emerald-600 bg-emerald-50/50 border-emerald-100' },
              { id: 'receptionist', label: 'Receptionist Desk', desc: 'Register walk-ins, triage queues, and check-in assistance', icon: Clipboard, color: 'hover:border-cyan-500 hover:ring-cyan-500/10 text-cyan-600 bg-cyan-50/50 border-cyan-100' },
              { id: 'admin', label: 'Admin Dashboard', desc: 'Full bed tracking, medical stocks, and clinical performance', icon: Shield, color: 'hover:border-indigo-500 hover:ring-indigo-500/10 text-indigo-600 bg-indigo-50/50 border-indigo-100' },
            ].map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  onClick={() => {
                    if (isLoggedIn && (loggedInRole === role.id || (role.id === 'receptionist' && loggedInRole === 'admin') || (role.id === 'admin' && loggedInRole === 'receptionist'))) {
                      setActiveRole(role.id as any);
                    } else {
                      localStorage.setItem('hospital_preselected_role', role.id);
                      if (isLoggedIn) {
                        logout();
                      }
                      setActiveRole('login');
                    }
                  }}
                  className="flex flex-col text-left p-5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50/50 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer group"
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${role.color} mb-4 transition-all duration-200`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {role.label}
                  </h3>
                  <p className="mt-2 text-[11px] text-slate-400 leading-relaxed flex-grow">
                    {role.desc}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                    <span>Secure Sign In</span>
                    <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Grid of Hospital Modules */}
      <section className="py-16 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Hospital Ecosystem Modules</h2>
          <p className="mt-4 text-sm text-slate-500">
            A comprehensive, fully synchronized software suite for medical staff and administrators. Switch roles in the top navbar to explore each module in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${feat.color} mb-4`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{feat.title}</h3>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed flex-grow">{feat.description}</p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-blue-600">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                  Live Syncing Active
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Role Switching Hackathon Showcase Box */}
      <section className="py-8 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-indigo-950 p-8 text-white relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 -z-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
          
          <div className="max-w-xl text-left">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-300 mb-4">
              Hackathon Demonstration Mode
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">How to Demo the Dynamic Reflection</h2>
            <p className="mt-4 text-xs text-slate-300 leading-relaxed">
              This system implements a single, unified client-side state engine. When you register a patient, trigger an emergency, consult, or allocate a bed, the results reflect instantly.
            </p>

            <ul className="mt-6 space-y-3.5 text-xs text-slate-200">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 font-bold">1</span>
                <span>Go to <strong>Patient</strong> or click the <strong>Patient Self-Checkin</strong> button below to register a new patient. Choose symptoms like "chest pain" or "high fever".</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 font-bold">2</span>
                <span>Switch to <strong>Doctor</strong>. You will see your newly registered patient appear at the top of their queue. Click <strong>Call Next</strong>, write notes, and press <strong>Admit Patient</strong>.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 font-bold">3</span>
                <span>Switch to <strong>Admin</strong> or <strong>Receptionist</strong> and visit the <strong>Bed Management</strong> ward view. You will see the patient occupying their allocated bed with a red indicator in real time!</span>
              </li>
            </ul>

             <div className="mt-8 flex flex-wrap gap-4">
               <button
                 id="btn-landing-demo-admin"
                 onClick={() => {
                   if (isLoggedIn && (loggedInRole === 'admin' || loggedInRole === 'receptionist')) {
                     setActiveRole('admin');
                   } else {
                     localStorage.setItem('hospital_preselected_role', 'admin');
                     if (isLoggedIn) logout();
                     setActiveRole('login');
                   }
                 }}
                 className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-xs font-semibold cursor-pointer active:scale-95 transition-all shadow-md shadow-indigo-600/20"
               >
                 Go to Admin Dashboard
               </button>
               <button
                 id="btn-landing-demo-register"
                 onClick={() => {
                   if (isLoggedIn && loggedInRole === 'patient') {
                     setActiveRole('patient');
                   } else {
                     if (isLoggedIn) logout();
                     setActiveRole('signup');
                   }
                 }}
                 className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 hover:border-slate-600 px-5 py-2.5 text-xs font-semibold cursor-pointer active:scale-95 transition-all"
               >
                 Register a Patient
               </button>
             </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center text-slate-400 text-xs">
          <p>© 2026 CareFirst Inc. Created for Hackathon Healthcare Innovation. Connected as {activeRole}.</p>
        </div>
      </footer>
    </div>
  );
};

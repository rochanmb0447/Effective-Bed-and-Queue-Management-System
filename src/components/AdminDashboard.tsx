import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { AdminTab, Patient, Doctor } from '../types';
import { BedManagement } from './BedManagement';
import { MedicineInventory } from './MedicineInventory';
import { Analytics } from './Analytics';
import { AIAssistant } from './AIAssistant';
import {
  LayoutDashboard,
  Users,
  Clock,
  BedDouble,
  Stethoscope,
  Pill,
  BarChart3,
  BrainCircuit,
  Settings,
  Flame,
  AlertTriangle,
  Search,
  Bell,
  CheckCircle,
  TrendingUp,
  Sliders,
  PlayCircle
} from 'lucide-react';
import { motion } from 'motion/react';

export const AdminDashboard: React.FC = () => {
  const { patients, doctors, beds, activeRole } = useHospital();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [patientSearch, setPatientSearch] = useState('');
  const [queueSearch, setQueueSearch] = useState('');
  const [queuePriorityFilter, setQueuePriorityFilter] = useState<'All' | 'Emergency' | 'Senior Citizen' | 'Normal'>('All');

  const departments = ['General OPD', 'Cardiology', 'Pediatrics', 'Orthopedics', 'Emergency'];

  // Count widgets
  const totalPatients = patients.length;
  const waitingPatients = patients.filter(p => p.status === 'Waiting');
  const availableBeds = beds.filter(b => b.status === 'Available').length;
  const activeDoctors = doctors.filter(d => d.status !== 'On Break').length;
  const emergencyCasesCount = patients.filter(p => p.priorityCategory === 'Emergency' && p.status !== 'Completed').length;

  const avgWaitingTime = waitingPatients.length > 0 
    ? Math.round(waitingPatients.reduce((sum, p) => sum + p.estimatedWaitTime, 0) / waitingPatients.length)
    : 15;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'Patient Registry', icon: Users },
    { id: 'queue', label: 'Queue Manager', icon: Clock },
    { id: 'beds', label: 'Bed Wards', icon: BedDouble },
    { id: 'doctors', label: 'Clinician Hub', icon: Stethoscope },
    { id: 'inventory', label: 'Pharmacy Stock', icon: Pill },
    { id: 'analytics', label: 'Analytics Insights', icon: BarChart3 },
    { id: 'ai', label: 'AI Copilot', icon: BrainCircuit },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  return (
    <div id="admin-portal-layout" className="flex min-h-[calc(100vh-4rem)] bg-slate-50/50">
      
      {/* Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 bg-white">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Navigation Control</span>
          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">Admin v1.2</span>
        </div>

        <nav className="flex-grow p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Dashboard Panel */}
      <main className="flex-grow p-6 sm:p-8 overflow-y-auto space-y-8 max-w-7xl mx-auto">
        
        {/* Mobile menu bar */}
        <div className="flex md:hidden flex-wrap gap-2 pb-4 border-b border-slate-100">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`flex items-center gap-1 px-3 py-2 rounded-xl text-[10px] font-bold cursor-pointer ${
                  isActive ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                <Icon className="h-3 w-3" />
                {item.label.split(' ')[0]}
              </button>
            );
          })}
        </div>

        {/* Dynamic Inner Tab Rendering */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* 1. Metric widgets block */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
                <span className="text-[9px] font-bold text-slate-400 block uppercase">Patients Today</span>
                <p className="text-xl font-bold text-slate-900 font-mono">{totalPatients}</p>
                <span className="text-[9px] text-emerald-500 font-semibold">Active OPD cases</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
                <span className="text-[9px] font-bold text-slate-400 block uppercase">In Queue</span>
                <p className="text-xl font-bold text-slate-900 font-mono text-amber-500">{waitingPatients.length}</p>
                <span className="text-[9px] text-slate-400 font-semibold">Awaiting consultation</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
                <span className="text-[9px] font-bold text-slate-400 block uppercase">Emergency cases</span>
                <p className="text-xl font-bold text-slate-900 font-mono text-red-500">{emergencyCasesCount}</p>
                <span className="text-[9px] text-red-400 font-bold animate-pulse">Critical priority</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
                <span className="text-[9px] font-bold text-slate-400 block uppercase">Ward Beds Free</span>
                <p className="text-xl font-bold text-slate-900 font-mono text-emerald-500">{availableBeds}</p>
                <span className="text-[9px] text-slate-400 font-semibold">ICU / General / ER</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
                <span className="text-[9px] font-bold text-slate-400 block uppercase">Doctors Active</span>
                <p className="text-xl font-bold text-slate-900 font-mono">{activeDoctors}</p>
                <span className="text-[9px] text-emerald-500 font-semibold">On-duty rosters</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
                <span className="text-[9px] font-bold text-slate-400 block uppercase">Avg wait time</span>
                <p className="text-xl font-bold text-slate-900 font-mono">{avgWaitingTime}m</p>
                <span className="text-[9px] text-blue-500 font-semibold">AI dynamic triage</span>
              </div>

            </div>

            {/* 2. Overview content split layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Recent intake logs (8 spans) */}
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Dynamic Patient Roster Census</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        <th className="py-2.5 px-3">Patient ID</th>
                        <th className="py-2.5 px-3">Triage Priority</th>
                        <th className="py-2.5 px-3">Clinic Dept</th>
                        <th className="py-2.5 px-3">Current Status</th>
                        <th className="py-2.5 px-3">Intake Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {patients.slice().reverse().slice(0, 5).map(p => (
                        <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-slate-800">{p.name} <span className="text-[10px] text-slate-400 font-normal font-mono">({p.tokenNumber})</span></td>
                          <td className="py-2.5 px-3">
                            <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full font-mono uppercase ${
                              p.priorityCategory === 'Emergency' ? 'bg-red-100 text-red-700 border border-red-200' :
                              p.priorityCategory === 'Senior Citizen' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {p.priorityCategory}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-slate-500">{p.department}</td>
                          <td className="py-2.5 px-3">
                            <span className={`text-[10px] font-bold ${
                              p.status === 'Waiting' ? 'text-amber-500' :
                              p.status === 'In-Consultation' ? 'text-emerald-500' :
                              p.status === 'Admitted' ? 'text-rose-500' : 'text-blue-500'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-400">{new Date(p.registerTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Column: Hospital system alerts (4 spans) */}
              <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Bell className="h-4 w-4 text-slate-400" />
                  Clinical system log
                </h3>
                
                <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                  
                  {emergencyCasesCount > 0 && (
                    <div className="rounded-lg border border-red-200 bg-red-50/50 p-3 space-y-1">
                      <div className="flex items-center gap-1 text-red-800 text-xs font-bold uppercase">
                        <Flame className="h-3.5 w-3.5 text-red-500 animate-bounce" />
                        Triage alert
                      </div>
                      <p className="text-[10px] text-red-700 leading-normal font-medium">
                        {emergencyCasesCount} Emergency tokens require immediate ER ward clearance! Ensure bay resources are active.
                      </p>
                    </div>
                  )}

                  <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3 space-y-1">
                    <div className="flex items-center gap-1 text-blue-800 text-xs font-bold uppercase">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                      Roster sync success
                    </div>
                    <p className="text-[10px] text-blue-700 leading-normal font-medium">
                      All clinical ward registries, pharmacy stock counters, and clinician timetables are fully integrated and synced with CareFirst.
                    </p>
                  </div>

                </div>
              </div>

            </div>

          </div>
        )}

        {activeTab === 'patients' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Hospital Patient Directory</h3>
                <p className="text-xs text-slate-400">View and audit all incoming outpatients, diagnoses, and bed states.</p>
              </div>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search patient name..."
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  className="rounded-xl border border-slate-200 py-1.5 pl-9 pr-4 text-xs outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase text-[9px] tracking-wider">
                    <th className="py-3 px-4">Patient ID / Token</th>
                    <th className="py-3 px-4">Age / Gender</th>
                    <th className="py-3 px-4">Primary Symptoms</th>
                    <th className="py-3 px-4">Assigned Department</th>
                    <th className="py-3 px-4">Current Status</th>
                    <th className="py-3 px-4">Rx Prescriptions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {patients
                    .filter(p => p.name.toLowerCase().includes(patientSearch.toLowerCase()))
                    .slice()
                    .reverse()
                    .map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="font-mono text-[9px] text-slate-400 mt-0.5">{p.tokenNumber}</p>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-500">
                          {p.age} y/o • {p.gender}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-600 max-w-[200px] truncate" title={p.symptoms}>
                          "{p.symptoms}"
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-500">
                          {p.department}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            p.status === 'Waiting' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                            p.status === 'In-Consultation' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 animate-pulse' :
                            p.status === 'Admitted' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-emerald-700 max-w-[150px] truncate" title={p.prescription || 'None'}>
                          {p.prescription || '—'}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {activeTab === 'queue' && (
          <div className="space-y-6">
            
            {/* Realtime Queue visual board */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Column A: Currently Calling (4 spans equivalent) */}
              <div className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">Currently Serving</h3>
                
                <div className="space-y-4">
                  {departments.map(dept => {
                    const servingPatient = patients.find(p => p.department === dept && p.status === 'In-Consultation');
                    return (
                      <div key={dept} className="flex justify-between items-center p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{dept}</p>
                          <p className="text-xs font-bold text-slate-700 mt-1">{servingPatient ? servingPatient.name : 'No patient active'}</p>
                        </div>
                        <div className="rounded-lg bg-blue-600 text-white font-mono text-xs font-black px-3 py-1.5 shadow-sm">
                          {servingPatient ? servingPatient.tokenNumber : '——'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Column B: Upcoming Waiting Line (8 spans equivalent) */}
              <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">Intake Waiting Line Queue</h3>
                
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 uppercase tracking-[0.2em] font-bold">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    Queue controls
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={queueSearch}
                      onChange={(e) => setQueueSearch(e.target.value)}
                      placeholder="Search patient"
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                    />
                    <select
                      value={queuePriorityFilter}
                      onChange={(e) => setQueuePriorityFilter(e.target.value as any)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                    >
                      <option value="All">All priorities</option>
                      <option value="Emergency">Emergency</option>
                      <option value="Senior Citizen">Senior Citizen</option>
                      <option value="Normal">Normal</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase text-[9px] tracking-wider">
                        <th className="py-2.5 px-3">Token ID</th>
                        <th className="py-2.5 px-3">Patient Name</th>
                        <th className="py-2.5 px-3">OPD Department</th>
                        <th className="py-2.5 px-3">Triage Priority</th>
                        <th className="py-2.5 px-3 text-right">Est. Wait</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {patients
                        .filter(p => p.status === 'Waiting')
                        .filter(p => {
                          const searchLower = queueSearch.toLowerCase();
                          const matchesSearch = p.name.toLowerCase().includes(searchLower) || p.tokenNumber.toLowerCase().includes(searchLower) || p.department.toLowerCase().includes(searchLower);
                          const matchesPriority = queuePriorityFilter === 'All' || p.priorityCategory === queuePriorityFilter;
                          return matchesSearch && matchesPriority;
                        })
                        .sort((a, b) => {
                          const priorityScore = { 'Emergency': 3, 'Senior Citizen': 2, 'Normal': 1 };
                          const scoreA = priorityScore[a.priorityCategory] || 0;
                          const scoreB = priorityScore[b.priorityCategory] || 0;
                          if (scoreA !== scoreB) return scoreB - scoreA;
                          return new Date(a.registerTime).getTime() - new Date(b.registerTime).getTime();
                        })
                        .map(p => (
                          <tr key={p.id} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{p.tokenNumber}</td>
                            <td className="py-2.5 px-3 font-extrabold text-slate-800">{p.name}</td>
                            <td className="py-2.5 px-3 font-semibold text-slate-500">{p.department}</td>
                            <td className="py-2.5 px-3">
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${
                                p.priorityCategory === 'Emergency' ? 'bg-red-100 text-red-700 animate-pulse border border-red-200' :
                                p.priorityCategory === 'Senior Citizen' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-600'
                              }`}>{p.priorityCategory} Priority</span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold font-mono text-slate-700">{p.estimatedWaitTime} min</td>
                          </tr>
                        ))}
                      {patients.filter(p => p.status === 'Waiting').length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400">No patients are currently in wait queues. All queues clear.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        )}

        {activeTab === 'beds' && <BedManagement />}

        {activeTab === 'doctors' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-sans">Clinician Clinical Registry</h3>
              <p className="text-xs text-slate-400">Roster, online status states, and daily diagnostic counters.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map(d => (
                <div key={d.id} className="rounded-2xl border border-slate-200 p-5 space-y-4 bg-white shadow-sm flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="p-2 bg-slate-50 text-slate-600 rounded-xl border border-slate-100 font-black text-xs font-mono">
                        {d.roomNumber}
                      </span>
                      <span className={`text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                        d.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                        d.status === 'In Consultation' ? 'bg-blue-100 text-blue-800 animate-pulse' : 'bg-amber-100 text-amber-800'
                      }`}>{d.status}</span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 mt-2">{d.name}</h4>
                    <p className="text-xs text-slate-500 font-semibold">{d.specialty} ({d.department})</p>
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Seen Today:</span>
                    <span className="font-mono font-bold text-slate-800">{d.todayPatientsCount} patients</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'inventory' && <MedicineInventory />}

        {activeTab === 'analytics' && <Analytics />}

        {activeTab === 'ai' && <AIAssistant />}

        {activeTab === 'settings' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Hospital Workflow Preferences</h3>
              <p className="text-xs text-slate-400">Configure parameters for waiting priority multipliers and emergency reserve beds.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase">Emergency Priority Wait Goal</label>
                <input
                  type="range"
                  min="1"
                  max="15"
                  defaultValue="2"
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold font-mono">
                  <span>1 Min</span>
                  <span>Target: 2 Mins</span>
                  <span>15 Mins</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase">ICU Reserved beds (Emergency Margin)</label>
                <input
                  type="range"
                  min="0"
                  max="4"
                  defaultValue="1"
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold font-mono">
                  <span>0 (None)</span>
                  <span>Reserve: 1 Bed</span>
                  <span>4 Beds</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase">SNR Fast-track Modifier</label>
                <input
                  type="range"
                  min="5"
                  max="30"
                  defaultValue="15"
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold font-mono">
                  <span>-5 mins</span>
                  <span>Deduct: -15 mins</span>
                  <span>-30 mins</span>
                </div>
              </div>

              <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 flex items-start gap-2">
                <Sliders className="h-5 w-5 text-blue-600 shrink-0" />
                <p className="text-[10px] text-blue-800 leading-normal font-medium">
                  Settings are currently active for simulation. Multipliers will dynamically calculate wait timers during new check-ins.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
};

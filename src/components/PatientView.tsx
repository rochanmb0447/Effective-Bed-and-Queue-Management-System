import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { Activity, ArrowRight, BedDouble, CalendarDays, ChevronRight, Clock, FileText, HeartPulse, LogOut, Pill, Ticket, Users } from 'lucide-react';
import { motion } from 'motion/react';

type PatientViewSection = 'overview' | 'visit' | 'medicines' | 'bed' | 'profile';

export const PatientView: React.FC = () => {
  const { patients, currentPatientSession, setCurrentPatientSession, beds, doctors, prescriptionOrders } = useHospital();
  const [activeSection, setActiveSection] = useState<PatientViewSection>('overview');
  const [searchToken, setSearchToken] = useState('');
  const [lookupError, setLookupError] = useState('');

  const activePatient = currentPatientSession ?? patients[0] ?? null;
  const assignedDoctor = activePatient?.doctorName ?? doctors[0]?.name ?? 'Your assigned care doctor';
  const nextConsultation = activePatient?.registerTime
    ? new Date(activePatient.registerTime).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : 'To be scheduled';
  const bedStatus = activePatient?.admittedBedId
    ? `Assigned to ${activePatient.admittedBedId}`
    : 'Awaiting bed update from the care team';
  const patientMedicines = prescriptionOrders.filter((order) => order.patientId === activePatient?.id);
  const patientPendingRx = patientMedicines.some((order) => order.status === 'Pending');

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const match = patients.find((patient) => patient.tokenNumber.toUpperCase() === searchToken.toUpperCase().trim());
    if (match) {
      setCurrentPatientSession(match);
      setActiveSection('overview');
    } else {
      setLookupError('Token not found. Please verify and try again.');
    }
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Users },
    { id: 'profile', label: 'Profile', icon: FileText },
    { id: 'visit', label: 'My Visit', icon: Ticket },
    { id: 'medicines', label: 'Medicines', icon: Pill },
    { id: 'bed', label: 'Bed Status', icon: BedDouble },
  ] as const;

  const renderContent = () => {
    if (activeSection === 'visit') {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="rounded-xl border border-blue-100 bg-blue-50 p-2 text-blue-600"><Ticket className="h-5 w-5" /></span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Your visit details</h3>
              <p className="text-xs text-slate-500">A simple summary of your current care plan.</p>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Token</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{activePatient?.tokenNumber ?? 'Pending'}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Department</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{activePatient?.department ?? 'General OPD'}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Symptoms</p>
              <p className="mt-1 text-sm text-slate-700">{activePatient?.symptoms ?? 'No symptoms recorded yet.'}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Priority</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{activePatient?.priorityCategory ?? 'Normal'}</p>
            </div>
          </div>
        </div>
      );
    }

    if (activeSection === 'medicines') {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="rounded-xl border border-emerald-100 bg-emerald-50 p-2 text-emerald-600"><Pill className="h-5 w-5" /></span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Your medicines</h3>
              <p className="text-xs text-slate-500">Medication updates shared by your care team.</p>
            </div>
          </div>
          {patientMedicines.length > 0 ? (
            <div className="space-y-3">
              {patientMedicines.map((order) => (
                <div key={order.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{order.doctorName}</p>
                      <p className="text-[11px] text-slate-500">{order.status}</p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">{order.status}</span>
                  </div>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {order.medicines.map((item) => (
                      <li key={item.medicineId} className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
                        <span>{item.name}</span>
                        <span className="font-semibold">x{item.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">No medicine instructions have been shared with you yet.</div>
          )}
        </div>
      );
    }

    if (activeSection === 'profile') {
      return (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                  <FileText className="h-3.5 w-3.5" /> Patient profile
                </div>
                <h3 className="mt-3 text-2xl font-bold text-slate-900">{activePatient?.name ?? 'Patient profile'}</h3>
                <p className="mt-1 text-sm text-slate-500">Complete contact details, risk profile, and appointment history.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Priority</p>
                <p className="mt-1 font-semibold text-slate-900">{activePatient?.priorityCategory ?? 'Normal'}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Age / Gender</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{activePatient?.age ?? '-'} / {activePatient?.gender ?? '-'}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Department</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{activePatient?.department ?? 'General OPD'}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Doctor</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{assignedDoctor}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Contact</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{activePatient?.phone ?? 'Not available'}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Bed</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{bedStatus}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Medical history</h3>
                  <p className="text-xs text-slate-500">Past diagnoses, prescriptions and clinician notes.</p>
                </div>
              </div>
              {activePatient?.medicalHistory?.length ? (
                <div className="space-y-3">
                  {activePatient.medicalHistory.map((record, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">{record.date}</p>
                        <span className="text-[10px] font-semibold uppercase text-slate-600">{record.doctor}</span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-900">{record.diagnosis}</p>
                      {record.prescription && <p className="mt-1 text-[12px] text-slate-600">Prescription: {record.prescription}</p>}
                      {record.notes && <p className="mt-1 text-[12px] text-slate-600">Notes: {record.notes}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">No historical medical records are available for this patient.</div>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">Upcoming appointments</h3>
                <p className="text-xs text-slate-500">Confirmed or pending visit slots are shown here.</p>
              </div>
              {activePatient?.appointments?.length ? (
                <div className="space-y-3">
                  {activePatient.appointments.map((appt, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                      <p className="text-sm font-semibold text-slate-900">{appt.date}</p>
                      <p className="mt-1 text-[11px] text-slate-500">{appt.department} with {appt.doctor}</p>
                      <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] ${
                        appt.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-700' : appt.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                      }`}>{appt.status}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">No future appointments have been scheduled yet.</div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (activeSection === 'bed') {
      return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600"><BedDouble className="h-5 w-5" /></span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Bed status</h3>
              <p className="text-xs text-slate-500">Your room or bed assignment will be shared here if needed.</p>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
            <div className="mb-2 flex items-center gap-2 text-slate-900"><HeartPulse className="h-4 w-4 text-rose-500" />Current update</div>
            <p>{bedStatus}</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <Activity className="h-3.5 w-3.5" /> Welcome back
              </div>
              <h3 className="mt-3 text-2xl font-bold text-slate-900">{activePatient?.name ?? 'Patient'}</h3>
              <p className="mt-1 text-sm text-slate-500">Your visit summary is kept simple for quick reference.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Status</p>
              <p className="mt-1 font-semibold text-slate-900">{activePatient?.status ?? 'Registered'}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500"><CalendarDays className="h-4 w-4" />Next consultation</div>
              <p className="mt-2 text-sm font-semibold text-slate-900">{nextConsultation}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500"><Users className="h-4 w-4" />Assigned doctor</div>
              <p className="mt-2 text-sm font-semibold text-slate-900">{assignedDoctor}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-slate-500"><Clock className="h-4 w-4" />Token</div>
              <p className="mt-2 text-sm font-semibold text-slate-900">{activePatient?.tokenNumber ?? 'Pending'}</p>
            </div>
          </div>

          {patientPendingRx && (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">Prescription sent to pharmacy</p>
              <p className="mt-1">Your prescription is currently waiting to be packed. You will see the medicine status in the My Visit and Medicines sections.</p>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">What to expect</h3>
          <p className="mt-2 text-sm text-slate-500">You will see your next consultation time, your assigned doctor and any medicine notes here in one place.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Simple visit overview</span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Medicine updates</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Bed updates</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="patient-view-container" className="min-h-[calc(100vh-4rem)] bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"><Activity className="h-3.5 w-3.5" /> Patient portal</span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Welcome to your care hub</h1>
            <p className="mt-1 text-sm text-slate-500">A clean view of your consultation, medicine and bed updates.</p>
          </div>
          {activePatient && (
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-right shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Signed in as</p>
              <p className="text-sm font-semibold text-slate-900">{activePatient.name}</p>
            </div>
          )}
        </div>

        <div className="mb-8 grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Patient menu</h2>
            <div className="mt-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button key={item.id} onClick={() => setActiveSection(item.id as PatientViewSection)} className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left text-sm font-semibold transition-all ${isActive ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'}`}>
                    <span className="flex items-center gap-2"><Icon className="h-4 w-4" />{item.label}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700"><HeartPulse className="h-4 w-4 text-rose-500" />Find your visit</div>
              <form onSubmit={handleLookup} className="mt-3 space-y-2">
                <input value={searchToken} onChange={(e) => setSearchToken(e.target.value)} placeholder="Enter token" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
                <button type="submit" className="w-full rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Open my visit</button>
              </form>
              {lookupError && <p className="mt-2 text-xs text-rose-600">{lookupError}</p>}
            </div>
          </aside>
          <div>{renderContent()}</div>
        </div>
      </div>
    </div>
  );
};
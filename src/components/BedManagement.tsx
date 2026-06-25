import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { BedDouble, ShieldCheck, Hammer, Sparkles, UserCheck, Search, Filter, Clock, Users, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const BedManagement: React.FC = () => {
  const {
    beds,
    patients,
    admitPatientToBed,
    releasePatientFromBed,
    setBedMaintenance,
  } = useHospital();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeWardFilter, setActiveWardFilter] = useState<'All' | 'ICU' | 'General' | 'Emergency'>('All');
  const [activeStatusFilter, setActiveStatusFilter] = useState<'All' | 'Available' | 'Occupied' | 'Under Maintenance'>('All');

  // Selected Bed details for modal
  const [selectedBed, setSelectedBed] = useState<any>(null);
  const [admitPatientId, setAdmitPatientId] = useState('');

  // Count metrics
  const totalBedsCount = beds.length;
  const occupiedBedsCount = beds.filter(b => b.status === 'Occupied').length;
  const availableBedsCount = beds.filter(b => b.status === 'Available').length;
  const maintenanceBedsCount = beds.filter(b => b.status === 'Under Maintenance').length;

  // Filter beds
  const filteredBeds = beds.filter(b => {
    const matchesSearch = b.number.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (b.patientName && b.patientName.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesWard = activeWardFilter === 'All' || b.type === activeWardFilter;
    const matchesStatus = activeStatusFilter === 'All' || b.status === activeStatusFilter;

    return matchesSearch && matchesWard && matchesStatus;
  });

  // Waiting patients who need a bed (e.g. status: Waiting or In-Consultation)
  const waitingForBeds = patients.filter(p => p.status === 'Waiting' || p.status === 'In-Consultation');

  const handleBedClick = (bed: any) => {
    setSelectedBed(bed);
    setAdmitPatientId('');
  };

  const handleAllocate = () => {
    if (!selectedBed || !admitPatientId) return;
    admitPatientToBed(admitPatientId, selectedBed.id);
    setSelectedBed(null);
  };

  const handleRelease = (bedId: string) => {
    releasePatientFromBed(bedId);
    setSelectedBed(null);
  };

  const handleToggleMaintenance = (bedId: string, currentStatus: string) => {
    const isUnderMaintenance = currentStatus === 'Under Maintenance';
    setBedMaintenance(bedId, !isUnderMaintenance);
    setSelectedBed(null);
  };

  return (
    <div id="bed-management-module" className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Wards Beds</span>
            <span className="text-xl font-bold text-slate-900 font-mono mt-0.5">{totalBedsCount}</span>
          </div>
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
            <BedDouble className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Occupied Beds</span>
            <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 text-red-500">{occupiedBedsCount}</span>
          </div>
          <div className="p-2 bg-red-50 text-red-500 rounded-xl">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Available Beds</span>
            <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 text-emerald-500">{availableBedsCount}</span>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Maintenance</span>
            <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 text-amber-500">{maintenanceBedsCount}</span>
          </div>
          <div className="p-2 bg-amber-50 text-amber-500 rounded-xl">
            <Hammer className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
        
        {/* Search */}
        <div className="relative flex-grow max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search bed ID or patient..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(['All', 'ICU', 'General', 'Emergency'] as const).map(w => (
              <button
                key={w}
                onClick={() => setActiveWardFilter(w)}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  activeWardFilter === w
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {w}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(['All', 'Available', 'Occupied', 'Under Maintenance'] as const).map(s => (
              <button
                key={s}
                onClick={() => setActiveStatusFilter(s)}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  activeStatusFilter === s
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {s === 'Under Maintenance' ? 'Maintenance' : s}
              </button>
            ))}
          </div>

        </div>

      </div>

      {/* Bed Layout Visual Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Render ICU Wards */}
        {['ICU', 'General', 'Emergency'].map(wardName => {
          const wardBedsList = filteredBeds.filter(b => b.type === wardName);
          if (wardBedsList.length === 0 && activeWardFilter !== 'All') return null;

          return (
            <div key={wardName} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${
                    wardName === 'ICU' ? 'bg-indigo-500' : wardName === 'General' ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'
                  }`} />
                  {wardName} Ward Beds
                </h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase font-mono bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-lg">
                  {beds.filter(b => b.type === wardName && b.status === 'Available').length} Available
                </span>
              </div>

              {wardBedsList.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No beds match filter criteria in this ward.</p>
              ) : (
                <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-3 lg:grid-cols-3 gap-3">
                  {wardBedsList.map(bed => (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      key={bed.id}
                      onClick={() => handleBedClick(bed)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer text-center relative aspect-square transition-all ${
                        bed.status === 'Available' ? 'border-emerald-200 bg-emerald-50/20 hover:bg-emerald-50 text-emerald-600 hover:border-emerald-400' :
                        bed.status === 'Occupied' ? 'border-rose-200 bg-rose-50/20 hover:bg-rose-50 text-rose-600 hover:border-rose-400' :
                        'border-amber-200 bg-amber-50/10 text-amber-500 hover:bg-amber-50'
                      }`}
                    >
                      <BedDouble className="h-6 w-6 mb-1.5" />
                      <span className="font-mono text-xs font-black">{bed.number}</span>
                      <span className="text-[9px] font-bold mt-0.5 truncate max-w-full">
                        {bed.status === 'Occupied' ? bed.patientName : bed.status === 'Under Maintenance' ? 'Cleaning' : 'Empty'}
                      </span>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

      </div>

      {/* Side drawer / Modal for Bed interactions */}
      <AnimatePresence>
        {selectedBed && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900"
              onClick={() => setSelectedBed(null)}
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className={`p-1.5 rounded-lg border ${
                    selectedBed.status === 'Available' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                    selectedBed.status === 'Occupied' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                  }`}>
                    <BedDouble className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Bed Allocation Details</h3>
                    <p className="text-[10px] text-slate-400 font-mono">{selectedBed.type} Ward • Room ID: {selectedBed.number}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedBed(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Status Specific Panel Content */}
              {selectedBed.status === 'Occupied' ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 space-y-2">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Occupying Patient</span>
                      <p className="text-sm font-extrabold text-slate-800">{selectedBed.patientName}</p>
                    </div>
                    {selectedBed.admissionTime && (
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 block uppercase">Admission Date-Time</span>
                        <p className="text-xs text-slate-600 font-mono">{new Date(selectedBed.admissionTime).toLocaleString()}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleToggleMaintenance(selectedBed.id, 'Available')}
                      className="flex-grow rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 py-2.5 text-xs font-semibold cursor-pointer active:scale-95 transition-all"
                    >
                      Send to Maintenance
                    </button>
                    <button
                      onClick={() => handleRelease(selectedBed.id)}
                      className="flex-grow rounded-xl bg-red-600 hover:bg-red-700 text-white py-2.5 text-xs font-semibold cursor-pointer active:scale-95 transition-all"
                    >
                      Discharge & Release Bed
                    </button>
                  </div>
                </div>
              ) : selectedBed.status === 'Under Maintenance' ? (
                <div className="space-y-4">
                  <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 flex items-start gap-3">
                    <Hammer className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-amber-800">Bed Under Service and Sanitation</h4>
                      <p className="text-[10px] text-amber-700 mt-1 leading-relaxed">
                        This bed is undergoing mandatory sanitation or equipment checks. Please sanitize and release before assigning new incoming clinical patients.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleMaintenance(selectedBed.id, 'Under Maintenance')}
                    className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-xs font-semibold cursor-pointer active:scale-95 transition-all"
                  >
                    Complete Maintenance (Make Available)
                  </button>
                </div>
              ) : (
                /* Available status: Allocate Drawer Form */
                <div className="space-y-4">
                  <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-emerald-800">Bed Available for Immediate Intake</h4>
                      <p className="text-[10px] text-emerald-700 mt-1 leading-relaxed">
                        This bed is clean and sanitized. Select any registered clinician's waiting outpatient below to admit them.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Select Patient seeking admission</label>
                    <select
                      value={admitPatientId}
                      onChange={(e) => setAdmitPatientId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs outline-none"
                    >
                      <option value="">-- Choose patient --</option>
                      {waitingForBeds.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.tokenNumber} - {p.symptoms.substring(0, 20)}...)</option>
                      ))}
                    </select>
                    {waitingForBeds.length === 0 && (
                      <p className="text-[10px] text-red-500 mt-1.5 font-bold">⚠️ No registered outpatients are currently requesting bed admission.</p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleToggleMaintenance(selectedBed.id, 'Available')}
                      className="flex-grow rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 py-2.5 text-xs font-semibold cursor-pointer"
                    >
                      Mark Under Maintenance
                    </button>
                    <button
                      onClick={handleAllocate}
                      disabled={!admitPatientId}
                      className="flex-grow rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Admit Patient
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

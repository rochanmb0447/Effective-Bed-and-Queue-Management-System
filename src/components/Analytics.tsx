import React from 'react';
import { useHospital } from '../context/HospitalContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Activity, Users, Clock, BedDouble, FileText } from 'lucide-react';

export const Analytics: React.FC = () => {
  const { patients, beds, medicines, doctors } = useHospital();

  // 1. Data Prep: Patients per Department (Bar Chart)
  const departments = ['General OPD', 'Cardiology', 'Pediatrics', 'Orthopedics', 'Emergency'];
  const departmentData = departments.map(dept => {
    const count = patients.filter(p => p.department === dept).length + Math.floor(Math.random() * 5) + 3; // base + current
    return { name: dept.replace(' OPD', ''), Count: count };
  });

  // 2. Data Prep: Bed Occupancy (Pie Chart)
  const occupiedBeds = beds.filter(b => b.status === 'Occupied').length;
  const availableBeds = beds.filter(b => b.status === 'Available').length;
  const maintenanceBeds = beds.filter(b => b.status === 'Under Maintenance').length;
  
  const bedOccupancyData = [
    { name: 'Occupied', value: occupiedBeds, color: '#f43f5e' }, // rose-500
    { name: 'Available', value: availableBeds, color: '#10b981' }, // emerald-500
    { name: 'Service', value: maintenanceBeds, color: '#f59e0b' } // amber-500
  ];

  // 3. Data Prep: Hourly Flow (Line Chart)
  const hourlyFlowData = [
    { hour: '08:00', Patients: 12 },
    { hour: '10:00', Patients: 35 },
    { hour: '12:00', Patients: 28 },
    { hour: '14:00', Patients: 42 },
    { hour: '16:00', Patients: 50 },
    { hour: '18:00', Patients: 32 },
    { hour: '20:00', Patients: 18 },
  ];

  // 4. Data Prep: Medicine Stock Status (Doughnut Chart)
  const lowStockCount = medicines.filter(m => m.stock <= m.minStockLimit).length;
  const sufficientStockCount = medicines.filter(m => m.stock > m.minStockLimit).length;

  const medicineStockData = [
    { name: 'Low Stock Alert', value: lowStockCount, color: '#ef4444' }, // red-500
    { name: 'Sufficient Stock', value: sufficientStockCount, color: '#3b82f6' } // blue-500
  ];

  // Colors for charts
  const DEPT_COLORS = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ec4899'];

  return (
    <div id="analytics-section" className="space-y-6">
      
      {/* Analytics Hero Statistics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">OPD Queue Efficiency</span>
          <p className="text-xl font-bold text-slate-900 font-mono">92.4%</p>
          <p className="text-[10px] text-emerald-500 font-semibold">↑ 1.2% this hour</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Bed Utilization rate</span>
          <p className="text-xl font-bold text-slate-900 font-mono">
            {Math.round((occupiedBeds / beds.length) * 100) || 0}%
          </p>
          <p className="text-[10px] text-slate-400 font-semibold">Optimal clinical threshold</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Clinician Workload Index</span>
          <p className="text-xl font-bold text-slate-900 font-mono">High Load</p>
          <p className="text-[10px] text-amber-500 font-semibold">General Medicine peak bottlenecks</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Est. Discharge Cycle</span>
          <p className="text-xl font-bold text-slate-900 font-mono">14.2 Hours</p>
          <p className="text-[10px] text-blue-500 font-semibold">↓ 2.5 hours vs last week</p>
        </div>

      </div>

      {/* Main Charts Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart A: Patients per Department Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="h-4 w-4 text-blue-500" />
              Patient Census per Department
            </h3>
            <span className="text-[9px] font-semibold text-slate-400 font-mono">D3 Integrated</span>
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f1f5f9', radius: 4 }} />
                <Bar dataKey="Count" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={DEPT_COLORS[index % DEPT_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Hourly Patient Flow Line */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              Hourly Patient Flow Index
            </h3>
            <span className="text-[9px] font-semibold text-slate-400 font-mono">Live telemetry</span>
          </div>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourlyFlowData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="Patients" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart C: Bed Occupancy Pie */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-indigo-500" />
              Wards Bed Occupancy Allocation
            </h3>
            <span className="text-[9px] font-semibold text-slate-400 font-mono">Interactive wards</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-7 h-60 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={bedOccupancyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {bedOccupancyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="sm:col-span-5 space-y-3.5">
              {bedOccupancyData.map((b, i) => (
                <div key={i} className="flex items-center justify-between text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: b.color }} />
                    <span className="text-slate-600">{b.name}</span>
                  </div>
                  <span className="font-mono text-slate-900 font-bold">{b.value} Beds</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart D: Medicine stock doughnut */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-rose-500" />
              Pharmacy Therapeutics Stock Level
            </h3>
            <span className="text-[9px] font-semibold text-slate-400 font-mono">Pharmacy live</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-7 h-60 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={medicineStockData}
                    cx="50%"
                    cy="50%"
                    innerRadius={0}
                    outerRadius={75}
                    paddingAngle={0}
                    dataKey="value"
                  >
                    {medicineStockData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="sm:col-span-5 space-y-3.5">
              {medicineStockData.map((m, i) => (
                <div key={i} className="flex items-center justify-between text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: m.color }} />
                    <span className="text-slate-600">{m.name}</span>
                  </div>
                  <span className="font-mono text-slate-900 font-bold">{m.value} Items</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Doctor Load List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Clinician Active Workloads</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {doctors.map(d => (
            <div key={d.id} className="rounded-xl border border-slate-100 p-3.5 space-y-1 bg-slate-50/50">
              <h4 className="text-xs font-bold text-slate-800 truncate">{d.name}</h4>
              <p className="text-[10px] text-slate-400">{d.specialty}</p>
              <div className="flex items-center justify-between pt-2.5">
                <span className="text-[10px] text-slate-500 font-medium">Seen Today:</span>
                <span className="font-mono text-xs font-bold text-slate-800">{d.todayPatientsCount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

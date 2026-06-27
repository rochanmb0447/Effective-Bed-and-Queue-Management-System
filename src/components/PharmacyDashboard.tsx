import React from 'react';
import { useHospital } from '../context/HospitalContext';
import { Pill, PackageCheck, AlertTriangle, UserRound, Stethoscope, Clock3, Box, CheckCircle2 } from 'lucide-react';

export const PharmacyDashboard: React.FC = () => {
  const { medicines, prescriptionOrders, packPrescriptionOrder, collectPrescriptionOrder } = useHospital();

  const pendingOrders = prescriptionOrders.filter(order => order.status === 'Pending');
  const packedOrders = prescriptionOrders.filter(order => order.status === 'Packed');
  const lowStock = medicines.filter(med => med.stock <= med.minStockLimit);

  return (
    <div id="pharmacy-portal" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-700">
              Pharmacy Operations
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">Medication Fulfilment Portal</h1>
            <p className="mt-2 text-sm text-slate-500">Doctor-issued prescriptions appear here for packing and handoff to the patient.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">Pending Orders</p>
            <p className="mt-1 text-2xl font-black text-slate-900">{pendingOrders.length}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-600">
            <PackageCheck className="h-4 w-4" />
            <p className="text-xs font-bold uppercase tracking-[0.25em]">Pending</p>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">{pendingOrders.length}</p>
          <p className="text-[11px] text-slate-500">Ready for packing</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-blue-600">
            <Box className="h-4 w-4" />
            <p className="text-xs font-bold uppercase tracking-[0.25em]">Packed</p>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">{packedOrders.length}</p>
          <p className="text-[11px] text-slate-500">Awaiting patient collection</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-4 w-4" />
            <p className="text-xs font-bold uppercase tracking-[0.25em]">Low Stock</p>
          </div>
          <p className="mt-3 text-2xl font-black text-slate-900">{lowStock.length}</p>
          <p className="text-[11px] text-slate-500">Medicines below reorder threshold</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Prescription Queue</h2>
              <p className="text-sm text-slate-500">Each order contains doctor ID, patient ID, medicine names, and quantity.</p>
            </div>
          </div>

          <div className="space-y-4">
            {prescriptionOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                No prescriptions have been sent from the doctor portal yet.
              </div>
            ) : (
              prescriptionOrders.map(order => (
                <div key={order.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{order.patientName}</p>
                      <p className="text-[11px] text-slate-500">Patient ID: {order.patientId} • Token: {order.patientToken}</p>
                    </div>
                    <div className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                      {order.status}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600">
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">Doctor: {order.doctorName}</span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">Doctor ID: {order.doctorId}</span>
                  </div>

                  <div className="mt-3 rounded-2xl bg-slate-50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">Medicines</p>
                    <ul className="mt-2 space-y-1 text-sm text-slate-700">
                      {order.medicines.map(item => (
                        <li key={item.medicineId} className="flex items-center justify-between rounded-lg bg-white px-3 py-2">
                          <span>{item.name}</span>
                          <span className="font-semibold text-slate-900">x{item.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500">Requested: {new Date(order.createdTime).toLocaleString()}</p>
                    <div className="flex gap-2">
                      {order.status !== 'Packed' && (
                        <button
                          onClick={() => packPrescriptionOrder(order.id)}
                          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"
                        >
                          Mark Packed
                        </button>
                      )}
                      {order.status === 'Packed' && (
                        <button
                          onClick={() => collectPrescriptionOrder(order.id)}
                          className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                        >
                          Mark Collected
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Pill className="h-4 w-4 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">Stock Overview</h2>
            </div>
            <div className="mt-4 space-y-3">
              {medicines.map(med => (
                <div key={med.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">{med.name}</p>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${med.stock <= med.minStockLimit ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {med.stock} {med.unit}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">Min: {med.minStockLimit} • Location: {med.location}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-600 to-indigo-600 p-6 text-white shadow-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="text-lg font-bold">Pharmacy Notification</h2>
            </div>
            <p className="mt-3 text-sm text-blue-100">Doctor prescriptions are automatically forwarded here with the patient ID, doctor ID, and medicine list for fast processing.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

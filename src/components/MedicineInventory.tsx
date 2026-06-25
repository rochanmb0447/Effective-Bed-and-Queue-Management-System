import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { 
  Pill, Plus, Search, AlertCircle, ShoppingBag, ShieldCheck, ChevronRight, 
  Sliders, Archive, Bell, ClipboardCheck, ArrowRight, Package, UserCheck, Check 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const MedicineInventory: React.FC = () => {
  const { 
    medicines, 
    updateMedicineStock, 
    addMedicine,
    prescriptionOrders,
    packPrescriptionOrder,
    collectPrescriptionOrder
  } = useHospital();
  
  const [activeTab, setActiveTab] = useState<'stock' | 'rx-orders'>('stock');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);

  // Search for claiming RX
  const [claimSearchQuery, setClaimSearchQuery] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Analgesics');
  const [stock, setStock] = useState('');
  const [unit, setUnit] = useState('Tablets');
  const [minStockLimit, setMinStockLimit] = useState('');
  const [location, setLocation] = useState('');

  const [message, setMessage] = useState('');

  // Low Stock list
  const lowStockMedicines = medicines.filter(m => m.stock <= m.minStockLimit);

  // Filters
  const categories = ['All', ...new Set(medicines.map(m => m.category))];

  const filteredMedicines = medicines.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Filter prescription orders
  const filteredRxOrders = prescriptionOrders.filter(order => {
    if (!claimSearchQuery.trim()) return true;
    const term = claimSearchQuery.toLowerCase().trim();
    return order.patientId.toLowerCase().includes(term) || 
           order.patientToken.toLowerCase().includes(term) || 
           order.patientName.toLowerCase().includes(term);
  });

  const handleUpdateStock = (medId: string, currentStock: number, isAddition: boolean) => {
    const amount = isAddition ? 50 : -50;
    const nextStock = Math.max(0, currentStock + amount);
    updateMedicineStock(medId, nextStock);
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !stock || !minStockLimit || !location) return;

    addMedicine({
      name,
      category,
      stock: parseInt(stock) || 0,
      unit,
      minStockLimit: parseInt(minStockLimit) || 10,
      location,
    });

    // Reset Form
    setName('');
    setStock('');
    setMinStockLimit('');
    setLocation('');
    setShowAddForm(false);
    setMessage(`Successfully cataloged ${name} in hospital storage.`);
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div id="medicine-inventory-module" className="space-y-6">
      
      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('stock')}
          className={`py-3 px-6 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'stock'
              ? 'border-blue-600 text-blue-600 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Archive className="h-4 w-4" />
          Medication Stock Inventory ({medicines.length})
        </button>
        <button
          onClick={() => setActiveTab('rx-orders')}
          className={`py-3 px-6 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 relative ${
            activeTab === 'rx-orders'
              ? 'border-blue-600 text-blue-600 font-black'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Bell className="h-4 w-4" />
          Clinical Rx Dispatch Queue
          {prescriptionOrders.filter(o => o.status === 'Pending').length > 0 && (
            <span className="absolute top-2.5 right-1.5 h-2 w-2 rounded-full bg-red-500 animate-ping" />
          )}
          <span className="ml-1 px-1.5 py-0.5 text-[9px] bg-slate-100 text-slate-600 rounded-full font-bold">
            {prescriptionOrders.filter(o => o.status === 'Pending').length} Pending
          </span>
        </button>
      </div>

      {activeTab === 'stock' ? (
        // TAB 1: STOCK MANAGEMENT
        <div className="space-y-6">
          {/* Alert Header for Low Stock items */}
          {lowStockMedicines.length > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50/50 p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 animate-pulse shrink-0 mt-0.5" />
              <div className="flex-grow">
                <h4 className="text-xs font-black text-red-800 uppercase tracking-wider">Pharmacy Low Stock Alert ({lowStockMedicines.length})</h4>
                <p className="text-[10px] text-red-700 mt-1">
                  The following critical therapeutics have dropped below safety thresholds. Please notify hospital supply runners immediately:
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {lowStockMedicines.map(m => (
                    <span key={m.id} className="inline-flex items-center gap-1.5 rounded-full bg-red-100 text-red-800 border border-red-200 px-2.5 py-0.5 text-[9px] font-bold font-mono">
                      {m.name} ({m.stock} {m.unit} left)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {message && (
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 p-4 rounded-xl text-xs font-bold">
              {message}
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
            {/* Search */}
            <div className="relative flex-grow max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search medications or categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
              />
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white py-1.5 px-3 text-xs font-semibold text-slate-600 outline-none"
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2 px-4 text-xs font-semibold cursor-pointer active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Add Medicine
              </button>
            </div>
          </div>

          {/* Add Medicine Form slide-drawer */}
          <AnimatePresence>
            {showAddForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
              >
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="h-4 w-4 text-blue-500" />
                  Catalog New Therapeutic Stock
                </h3>

                <form onSubmit={handleAddMedicine} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Generic / Brand Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Lipitor 10mg"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Therapeutic Class</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-2 px-3 text-xs"
                    >
                      <option value="Analgesics">Analgesics</option>
                      <option value="Antibiotics">Antibiotics</option>
                      <option value="Anti-inflammatory">Anti-inflammatory</option>
                      <option value="Cardiovascular">Cardiovascular</option>
                      <option value="Antidiabetics">Antidiabetics</option>
                      <option value="Respiratory">Respiratory</option>
                      <option value="Anesthetics">Anesthetics</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Initial Stock Count</label>
                    <input
                      type="number"
                      required
                      placeholder="250"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Dispensing Unit</label>
                    <input
                      type="text"
                      required
                      placeholder="Tablets / Inhalers / Vials"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Safety Threshold Limit</label>
                    <input
                      type="number"
                      required
                      placeholder="50"
                      value={minStockLimit}
                      onChange={(e) => setMinStockLimit(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Storage Location Shelf</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cabinet B, Shelf 4"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-2 px-3 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-3 pt-2">
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2 text-xs font-semibold cursor-pointer active:scale-95"
                    >
                      Commit Entry to Database
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Stock Table */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Therapeutic Name</th>
                    <th className="py-3 px-4">Classification</th>
                    <th className="py-3 px-4 text-center">Remaining Stock</th>
                    <th className="py-3 px-4">Threshold</th>
                    <th className="py-3 px-4">Cabinet Location</th>
                    <th className="py-3 px-4 text-right">Quick Stock Actions (50)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredMedicines.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No medication items match search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredMedicines.map((m) => {
                      const isLow = m.stock <= m.minStockLimit;
                      return (
                        <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                            <Pill className={`h-4 w-4 ${isLow ? 'text-red-500 animate-bounce' : 'text-blue-500'}`} />
                            {m.name}
                            {isLow && (
                              <span className="text-[9px] font-black bg-red-100 text-red-700 px-1.5 py-0.5 rounded uppercase">LOW</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-500">{m.category}</td>
                          <td className={`py-3.5 px-4 text-center font-bold font-mono text-sm ${isLow ? 'text-red-600 font-extrabold' : 'text-slate-900'}`}>
                            {m.stock} <span className="text-[10px] font-normal text-slate-400 font-sans">{m.unit}</span>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-500">{m.minStockLimit} {m.unit}</td>
                          <td className="py-3.5 px-4 font-mono font-medium text-slate-500">{m.location}</td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => handleUpdateStock(m.id, m.stock, false)}
                                disabled={m.stock <= 0}
                                className="py-1 px-2.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold active:scale-90 transition-all disabled:opacity-30 cursor-pointer"
                              >
                                -
                              </button>
                              <button
                                onClick={() => handleUpdateStock(m.id, m.stock, true)}
                                className="py-1 px-2.5 rounded bg-slate-900 hover:bg-slate-800 text-white font-bold active:scale-90 transition-all cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        // TAB 2: CLINICAL RX DISPATCH QUEUE (Pharmacy Workstation)
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Patient Claim & Dispensing Registry</h3>
                <p className="text-xs text-slate-400 mt-1">Dispense doctor-prescribed therapeutics directly. Pack orders in advance to avoid OPD congestion.</p>
              </div>

              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Patient Name, ID (e.g. p-1) or Token (e.g. Normal-102)"
                  value={claimSearchQuery}
                  onChange={(e) => setClaimSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-xs outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRxOrders.length === 0 ? (
              <div className="md:col-span-2 lg:col-span-3 text-center py-12 bg-white border border-slate-200 rounded-2xl text-slate-400 text-xs">
                <ClipboardCheck className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                No prescription orders match search criteria.
              </div>
            ) : (
              filteredRxOrders.map((order) => {
                const orderDate = new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                return (
                  <motion.div
                    key={order.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`rounded-2xl border bg-white p-5 shadow-sm flex flex-col justify-between space-y-4 ${
                      order.status === 'Pending' ? 'border-amber-200/80 bg-amber-50/5' :
                      order.status === 'Packed' ? 'border-blue-200 bg-blue-50/5' : 'border-slate-100 bg-slate-50/20'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-black bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg border border-slate-200">
                          {order.patientToken}
                        </span>
                        
                        <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          order.status === 'Pending' ? 'bg-amber-50 text-amber-600 border border-amber-200 animate-pulse' :
                          order.status === 'Packed' ? 'bg-blue-50 text-blue-600 border border-blue-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        }`}>
                          {order.status === 'Pending' ? <Package className="h-3 w-3" /> : 
                           order.status === 'Packed' ? <Sliders className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                          {order.status}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{order.patientName}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">ID: {order.patientId} • Prescribed by {order.doctorName} at {orderDate}</p>
                      </div>

                      <div className="bg-white border border-slate-100/80 rounded-xl p-3 space-y-2">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase">Therapeutics Dispatched:</span>
                        <div className="space-y-1">
                          {order.medicines.map((m, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-slate-700">
                              <span className="font-medium flex items-center gap-1">
                                <Pill className="h-3 w-3 text-slate-400" />
                                {m.name}
                              </span>
                              <span className="font-bold font-mono">x{m.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      {order.status === 'Pending' ? (
                        <button
                          onClick={() => packPrescriptionOrder(order.id)}
                          className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-95"
                        >
                          <Package className="h-3.5 w-3.5" />
                          Pack & Label Prescription
                        </button>
                      ) : order.status === 'Packed' ? (
                        <button
                          onClick={() => collectPrescriptionOrder(order.id)}
                          className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 active:scale-95"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          Handover to Patient
                        </button>
                      ) : (
                        <div className="flex items-center justify-center gap-1.5 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-100">
                          <Check className="h-4 w-4" />
                          Collected by Patient
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      )}

    </div>
  );
};

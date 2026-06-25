import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { Activity, HeartPulse, User, Shield, Stethoscope, Clipboard, AlertTriangle, RefreshCw, ChevronDown, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar: React.FC = () => {
  const { activeRole, setActiveRole, triggerEmergencySimulation, resetToDefault, currentPatientSession, isLoggedIn, loggedInRole, logout } = useHospital();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifTriggered, setNotifTriggered] = useState(false);

  const roles = [
    { id: 'admin', label: 'Admin', icon: Shield, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
    { id: 'doctor', label: 'Doctor', icon: Stethoscope, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    { id: 'receptionist', label: 'Receptionist', icon: Clipboard, color: 'text-cyan-600 bg-cyan-50 border-cyan-200' },
    { id: 'patient', label: 'Patient', icon: User, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  ];

  const handleRoleSelect = (roleId: string) => {
    if (!isLoggedIn) {
      localStorage.setItem('hospital_preselected_role', roleId);
      setActiveRole('login');
    } else {
      if (roleId === loggedInRole || (roleId === 'receptionist' && loggedInRole === 'admin') || (roleId === 'admin' && loggedInRole === 'receptionist')) {
        setActiveRole(roleId as any);
      } else {
        localStorage.setItem('hospital_preselected_role', roleId);
        logout();
        setActiveRole('login');
      }
    }
  };

  const handleSimulateEmergency = () => {
    triggerEmergencySimulation();
    setNotifTriggered(true);
    setTimeout(() => setNotifTriggered(false), 3000);
  };

  return (
    <header id="app-navbar" className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo and branding */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveRole('landing')}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white shadow-md shadow-blue-500/20">
            <HeartPulse className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Care<span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">First</span>
            </span>
            <p className="text-[10px] font-medium text-slate-500 tracking-wider uppercase -mt-1">Smart Hospital Hub</p>
          </div>
        </div>

        {/* Dynamic Role Swapper Pill Grid */}
        <div className="hidden lg:flex items-center gap-1.5 rounded-2xl bg-slate-100 p-1">
          {roles.map((r) => {
            const Icon = r.icon;
            const isActive = activeRole === r.id;
            return (
              <button
                key={r.id}
                id={`navbar-role-${r.id}`}
                onClick={() => handleRoleSelect(r.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                {r.label}
              </button>
            );
          })}
        </div>

        {/* Small Screen Role Menu Button */}
        <div className="lg:hidden relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            Role: <span className="capitalize text-blue-600">{activeRole}</span>
            <ChevronDown className="h-3 w-3" />
          </button>
          
          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl"
              >
                {roles.map((r) => {
                  const Icon = r.icon;
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        handleRoleSelect(r.id);
                        setDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Icon className="h-4 w-4 text-slate-400" />
                      {r.label} View
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Actions section */}
        <div className="flex items-center gap-3">
          
          {/* Quick simulation alerts */}
          <button
            id="btn-simulate-emergency"
            onClick={handleSimulateEmergency}
            className="relative flex items-center gap-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-all duration-200 cursor-pointer shadow-sm active:scale-95"
          >
            <AlertTriangle className="h-3.5 w-3.5 animate-bounce" />
            <span className="hidden sm:inline">Simulate Emergency</span>
            
            {notifTriggered && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </button>

          {/* Refresh/Reset Demo Data Button */}
          <button
            id="btn-reset-demo"
            onClick={resetToDefault}
            title="Reset Database to Default"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-all cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          {/* Divider */}
          <div className="h-6 w-px bg-slate-200"></div>

          {/* User badge */}
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
              <User className="h-4 w-4" />
            </div>
            <div className="hidden md:block text-left">
              {activeRole === 'patient' && currentPatientSession ? (
                <>
                  <p className="text-xs font-semibold text-slate-800 truncate max-w-[100px]">{currentPatientSession.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{currentPatientSession.tokenNumber}</p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold text-slate-800 capitalize">{activeRole} Panel</p>
                  <p className="text-[10px] text-emerald-500 font-medium">
                    {isLoggedIn ? '● Logged In' : '● Guest'}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Log Out Button */}
          {isLoggedIn && (
            <button
              id="btn-navbar-logout"
              onClick={() => {
                logout();
              }}
              className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 px-3.5 py-1.5 text-xs font-bold text-rose-600 transition-all cursor-pointer shadow-sm active:scale-95"
            >
              Sign Out
            </button>
          )}

        </div>

      </div>
    </header>
  );
};

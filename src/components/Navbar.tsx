import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import { HeartPulse, User, AlertTriangle, RefreshCw } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { activeRole, setActiveRole, triggerEmergencySimulation, resetToDefault, currentPatientSession, isLoggedIn, logout } = useHospital();
  const [notifTriggered, setNotifTriggered] = useState(false);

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

        {/* Spacer: keep layout balanced without role selection */}
        <div className="flex-1" />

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

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HospitalProvider, useHospital } from './context/HospitalContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { AdminDashboard } from './components/AdminDashboard';
import { DoctorDashboard } from './components/DoctorDashboard';
import { PatientView } from './components/PatientView';

function HospitalAppContent() {
  const { activeRole, isLoggedIn, loggedInRole } = useHospital();

  const renderContent = () => {
    if (activeRole === 'landing') {
      return <LandingPage />;
    }
    if (activeRole === 'login') {
      return <AuthPage initialMode="login" />;
    }
    if (activeRole === 'signup') {
      return <AuthPage initialMode="signup" />;
    }

    // Gated Dashboard pages require isLoggedIn to be true
    if (!isLoggedIn) {
      return <AuthPage initialMode="login" />;
    }

    // Role-based Access Control: Verify if the requested activeRole matches their actual authorized loggedInRole.
    // 'admin' and 'receptionist' are allowed to share dashboards.
    const isAuthorized = 
      activeRole === loggedInRole || 
      (activeRole === 'receptionist' && loggedInRole === 'admin') ||
      (activeRole === 'admin' && loggedInRole === 'receptionist');

    if (!isAuthorized) {
      // If trying to access a view they are not logged into, redirect to login for that specific role
      localStorage.setItem('hospital_preselected_role', activeRole);
      return <AuthPage initialMode="login" />;
    }

    switch (activeRole) {
      case 'admin':
      case 'receptionist':
        return <AdminDashboard />;
      case 'doctor':
        return <DoctorDashboard />;
      case 'patient':
        return <PatientView />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans">
      {/* Top Navbar with role switcher */}
      <Navbar />

      {/* Main workspace container */}
      <div className="flex-grow">
        {renderContent()}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HospitalProvider>
      <HospitalAppContent />
    </HospitalProvider>
  );
}

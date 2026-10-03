import React from 'react';
import { PatientProvider, usePatient } from './context/PatientContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardOverview } from './components/DashboardOverview';
import { WellnessRemindersPanel } from './components/WellnessRemindersPanel';
import { AppointmentBooking } from './components/AppointmentBooking';
import { ToothMapChart } from './components/ToothMapChart';
import { PrescriptionLocker } from './components/PrescriptionLocker';
import { MedicalRecordsVault } from './components/MedicalRecordsVault';
import { CareTeamMessaging } from './components/CareTeamMessaging';
import { BillingLedger } from './components/BillingLedger';
import { HipaaAuditPanel } from './components/HipaaAuditPanel';
import { SessionLockModal } from './components/SessionLockModal';
import { NotificationToastContainer } from './components/NotificationToastContainer';
import { GeminiChatbot } from './components/GeminiChatbot';

const MainContent: React.FC = () => {
  const { activeTab } = usePatient();

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardOverview />;
      case 'wellness':
        return <WellnessRemindersPanel />;
      case 'booking':
        return <AppointmentBooking />;
      case 'tooth_map':
        return <ToothMapChart />;
      case 'prescriptions':
        return <PrescriptionLocker />;
      case 'records':
        return <MedicalRecordsVault />;
      case 'messaging':
        return <CareTeamMessaging />;
      case 'billing':
        return <BillingLedger />;
      case 'audit':
        return <HipaaAuditPanel />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFA] text-[#0F2A2A]">
      <Header />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />

        <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
          {renderTab()}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#C9DADA] bg-white py-4 px-6 text-center text-xs text-[#3E6B6B] no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-[#004D4D]">DentCare Management Platform</span>
            <span>·</span>
            <span>Patient Portal v3.0</span>
          </div>
          <div>
            HIPAA Security Rule (45 CFR Part 160 & 164) · End-to-End AES-256-GCM Encrypted
          </div>
        </div>
      </footer>

      {/* Modals & Overlays */}
      <SessionLockModal />
      <NotificationToastContainer />
      <GeminiChatbot />
    </div>
  );
};

export default function App() {
  return (
    <PatientProvider>
      <MainContent />
    </PatientProvider>
  );
}

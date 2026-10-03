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
import { MemberProfile } from './components/MemberProfile';
import { AuthModal } from './components/AuthModal';
import { SessionLockModal } from './components/SessionLockModal';
import { NotificationToastContainer } from './components/NotificationToastContainer';
import { GeminiChatbot } from './components/GeminiChatbot';
import { MobileBottomNav } from './components/MobileBottomNav';

import { Sparkles } from 'lucide-react';

const MainContent: React.FC = () => {
  const {
    activeTab,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setIsGeminiChatOpen,
    isGeminiChatOpen,
  } = usePatient();

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardOverview />;
      case 'profile':
        return <MemberProfile />;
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFA] text-[#0F2A2A] overflow-x-hidden w-full max-w-full">
      <Header />

      <div className="flex-1 flex flex-col md:flex-row w-full max-w-full overflow-x-hidden">
        <Sidebar />

        <main className="flex-1 p-3 sm:p-5 lg:p-8 max-w-7xl mx-auto w-full pb-24 md:pb-8 overflow-x-hidden">
          {renderTab()}
        </main>
      </div>

      {/* Floating Action Button (FAB) for Gemini AI Assistant on Mobile */}
      {!isGeminiChatOpen && (
        <button
          onClick={() => setIsGeminiChatOpen(true)}
          className="md:hidden fixed bottom-20 right-4 z-40 bg-[#004D4D] text-white p-3.5 rounded-full shadow-2xl hover:bg-[#008080] border border-white/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
          aria-label="Open AI Dental Concierge"
          title="Open AI Dental Concierge"
        >
          <Sparkles className="w-5 h-5 text-[#FF6F61] animate-pulse" />
        </button>
      )}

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
      <MobileBottomNav />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />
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

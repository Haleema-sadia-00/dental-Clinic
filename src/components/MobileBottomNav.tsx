import React from 'react';
import { usePatient } from '../context/PatientContext';
import {
  LayoutDashboard,
  HeartPulse,
  CalendarCheck,
  User,
  Menu,
} from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    setIsMobileMenuOpen,
    wellnessData,
    patient,
  } = usePatient();

  const isWellnessAlert =
    wellnessData.overallRecallStatus === 'overdue' ||
    wellnessData.overallRecallStatus === 'due_now';

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#C9DADA] z-30 px-2 py-1 flex items-center justify-around h-16 shadow-lg no-print"
    >
      {/* 1. Overview */}
      <button
        onClick={() => setActiveTab('overview')}
        className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all cursor-pointer ${
          activeTab === 'overview'
            ? 'text-[#004D4D] font-bold'
            : 'text-[#3E6B6B] hover:text-[#004D4D]'
        }`}
      >
        <LayoutDashboard className={`w-5 h-5 ${activeTab === 'overview' ? 'text-[#008080]' : ''}`} />
        <span className="text-[10px] mt-0.5">Overview</span>
      </button>

      {/* 2. Wellness */}
      <button
        onClick={() => setActiveTab('wellness')}
        className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl relative transition-all cursor-pointer ${
          activeTab === 'wellness'
            ? 'text-[#004D4D] font-bold'
            : 'text-[#3E6B6B] hover:text-[#004D4D]'
        }`}
      >
        <div className="relative">
          <HeartPulse className={`w-5 h-5 ${activeTab === 'wellness' ? 'text-[#008080]' : ''}`} />
          {isWellnessAlert && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#FF6F61] rounded-full animate-ping"></span>
          )}
          {isWellnessAlert && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#FF6F61] rounded-full border border-white"></span>
          )}
        </div>
        <span className="text-[10px] mt-0.5">Recalls</span>
      </button>

      {/* 3. Booking */}
      <button
        onClick={() => setActiveTab('booking')}
        className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all cursor-pointer ${
          activeTab === 'booking'
            ? 'text-[#004D4D] font-bold'
            : 'text-[#3E6B6B] hover:text-[#004D4D]'
        }`}
      >
        <CalendarCheck className={`w-5 h-5 ${activeTab === 'booking' ? 'text-[#008080]' : ''}`} />
        <span className="text-[10px] mt-0.5">Booking</span>
      </button>

      {/* 4. Profile */}
      <button
        onClick={() => setActiveTab('profile')}
        className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all cursor-pointer ${
          activeTab === 'profile'
            ? 'text-[#004D4D] font-bold'
            : 'text-[#3E6B6B] hover:text-[#004D4D]'
        }`}
      >
        <User className={`w-5 h-5 ${activeTab === 'profile' ? 'text-[#008080]' : ''}`} />
        <span className="text-[10px] mt-0.5 truncate max-w-[50px]">{patient.name.split(' ')[0] || 'Profile'}</span>
      </button>

      {/* 5. Menu Drawer */}
      <button
        onClick={() => setIsMobileMenuOpen(true)}
        className="flex flex-col items-center justify-center flex-1 py-1 rounded-xl text-[#3E6B6B] hover:text-[#004D4D] transition-all cursor-pointer"
        aria-label="Open full menu"
      >
        <Menu className="w-5 h-5" />
        <span className="text-[10px] mt-0.5">Menu</span>
      </button>
    </nav>
  );
};

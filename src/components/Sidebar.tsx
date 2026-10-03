import React from 'react';
import { usePatient } from '../context/PatientContext';
import {
  LayoutDashboard,
  CalendarCheck,
  Smile,
  Pill,
  FileText,
  MessageSquare,
  CreditCard,
  ShieldAlert,
  Sparkles,
  HeartPulse,
  X,
  User,
  Shield,
  Lock,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  badgeAlert?: boolean;
}

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    pendingBalanceTotal,
    unreadNotificationCount,
    prescriptions,
    wellnessData,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    patient,
    healthMetrics,
    setIsAuthModalOpen,
    setAuthModalMode,
    savedPatients,
    isAuthenticated,
    lockSession,
    setIsGeminiChatOpen,
  } = usePatient();

  const activePrescriptionsCount = prescriptions.filter(p => p.status === 'active').length;

  let wellnessBadge: string | undefined = undefined;
  let wellnessAlert = false;
  if (wellnessData.overallRecallStatus === 'overdue') {
    wellnessBadge = 'Overdue';
    wellnessAlert = true;
  } else if (wellnessData.overallRecallStatus === 'due_now') {
    wellnessBadge = 'Due Now';
    wellnessAlert = true;
  } else if (wellnessData.overallRecallStatus === 'due_soon') {
    wellnessBadge = '30 Days';
  } else {
    wellnessBadge = 'Active';
  }

  const navItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
    },
    {
      id: 'profile',
      label: 'Member Profile',
      icon: User,
      badge: 'Account',
    },
    {
      id: 'wellness',
      label: 'Wellness & Recalls',
      icon: HeartPulse,
      badge: wellnessBadge,
      badgeAlert: wellnessAlert,
    },
    {
      id: 'booking',
      label: 'Smart Booking',
      icon: CalendarCheck,
    },
    {
      id: 'tooth_map',
      label: 'FDI Tooth Map',
      icon: Smile,
    },
    {
      id: 'prescriptions',
      label: 'Prescription Locker',
      icon: Pill,
      badge: activePrescriptionsCount > 0 ? activePrescriptionsCount : undefined,
    },
    {
      id: 'records',
      label: 'Medical Records & EHR',
      icon: FileText,
    },
    {
      id: 'messaging',
      label: 'Care Team Chat',
      icon: MessageSquare,
      badge: 'Secure',
    },
    {
      id: 'billing',
      label: 'Invoices & Billing',
      icon: CreditCard,
      badge: pendingBalanceTotal > 0 ? `$${pendingBalanceTotal}` : undefined,
      badgeAlert: pendingBalanceTotal > 0,
    },
    {
      id: 'audit',
      label: 'HIPAA & Security',
      icon: ShieldAlert,
    },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setIsMobileMenuOpen(false);
  };

  const navContent = (
    <nav className="flex flex-col gap-1">
      {navItems.map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.id)}
            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all text-left cursor-pointer min-h-[44px] ${
              isActive
                ? 'bg-[#008080] text-white shadow-xs'
                : 'text-[#E6F2F2] hover:bg-[#008080]/30 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#E6F2F2]/80'}`} />
              <span>{item.label}</span>
            </div>

            {item.badge && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  item.badgeAlert
                    ? 'bg-[#FF6F61] text-white shadow-xs'
                    : 'bg-[#E6F2F2] text-[#004D4D]'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* DESKTOP SIDEBAR (Visible on md and larger) */}
      <aside className="hidden md:flex w-64 bg-[#004D4D] text-[#E6F2F2] flex-col justify-between shrink-0 select-none p-4 sticky top-[61px] h-[calc(100vh-61px)] overflow-y-auto">
        <div className="space-y-4">
          {/* Patient Quick Status Box */}
          <div
            onClick={() => setActiveTab('profile')}
            className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#008080] hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
            title="Click to view Member Profile & Health History"
          >
            <div className="flex items-center gap-3 truncate">
              <div className="w-9 h-9 rounded-full bg-[#008080] text-white font-bold flex items-center justify-center text-xs shrink-0 border border-white/20 group-hover:scale-105 transition-transform">
                {patient.avatarInitials}
              </div>
              <div className="leading-tight truncate">
                <div className="font-bold text-white text-xs truncate group-hover:text-emerald-300 transition-colors">
                  {patient.name}
                </div>
                <div className="text-[11px] text-[#E6F2F2]/70 mt-0.5">
                  Dental Score: <span className="font-bold text-white">{healthMetrics.dentalHealthScore}/100</span>
                </div>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setAuthModalMode('switch_patient');
                setIsAuthModalOpen(true);
              }}
              className="text-[10px] bg-white/10 hover:bg-[#008080] text-white px-2 py-1 rounded font-semibold transition-colors shrink-0"
              title="Switch Patient or Family Member"
            >
              Switch
            </button>
          </div>

          {/* Navigation links */}
          {navContent}
        </div>

        {/* Primary Care Team bottom indicator */}
        <div className="p-3.5 rounded-xl bg-[#008080]/20 border border-[#008080]/40 text-xs mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-white font-bold">Primary Care Team</span>
            <span className="text-[10px] bg-[#E6F2F2] text-[#004D4D] px-1.5 py-0.5 rounded font-semibold">
              Active
            </span>
          </div>
          <p className="text-[#E6F2F2] text-[11px] leading-relaxed">
            Dr. Sara Khan, DDS<br />
            Endodontics & Restorative<br />
            <span className="text-[#C9DADA]">Operatory Chair #2</span>
          </p>
        </div>
      </aside>

      {/* MOBILE SLIDE-OVER DRAWER (Rendered when isMobileMenuOpen is true) */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop Overlay */}
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            aria-hidden="true"
          />

          {/* Drawer Sheet */}
          <div className="relative w-80 max-w-[85vw] bg-[#004D4D] text-[#E6F2F2] h-full z-10 flex flex-col justify-between p-4 shadow-2xl overflow-y-auto animate-in slide-in-from-left duration-200">
            <div className="space-y-4">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🦷</span>
                  <div>
                    <div className="font-extrabold text-white text-base">DentCare Portal</div>
                    <div className="text-[10px] text-[#E6F2F2]/70">HIPAA Secure Care Hub</div>
                  </div>
                </div>

                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-white hover:bg-white/10 cursor-pointer transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Patient Card */}
              <div
                onClick={() => {
                  setActiveTab('profile');
                  setIsMobileMenuOpen(false);
                }}
                className="p-3 rounded-xl bg-white/10 border border-white/10 hover:border-[#008080] transition-colors cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#008080] text-white font-bold flex items-center justify-center text-xs">
                    {patient.avatarInitials}
                  </div>
                  <div>
                    <div className="font-bold text-xs text-white">{patient.name}</div>
                    <div className="text-[10px] text-[#E6F2F2]/80">{patient.id} · Profile →</div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMobileMenuOpen(false);
                    setAuthModalMode('switch_patient');
                    setIsAuthModalOpen(true);
                  }}
                  className="text-[10px] font-bold text-white bg-[#008080] hover:bg-[#004D4D] px-2 py-1 rounded"
                >
                  Switch
                </button>
              </div>

              {/* Navigation list */}
              {navContent}
            </div>

            {/* Bottom Clinical Controls & Close */}
            <div className="pt-3 border-t border-white/10 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    lockSession();
                  }}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#E6F2F2] text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Lock className="w-3.5 h-3.5 text-[#008080]" />
                  <span>Lock Session</span>
                </button>

                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsGeminiChatOpen(true);
                  }}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-[#008080] hover:bg-[#006666] text-white text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
                  <span>AI Assistant</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-[#E6F2F2]/80 text-[11px] px-1">
                <span>Dr. Sara Khan, DDS</span>
                <span>Chair #2 · Active</span>
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-2 rounded-xl text-xs transition-colors cursor-pointer text-center"
              >
                Close Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

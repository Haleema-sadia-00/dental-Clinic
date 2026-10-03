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

  return (
    <aside className="w-full md:w-64 bg-[#004D4D] text-[#E6F2F2] flex flex-col justify-between shrink-0 select-none">
      {/* Navigation Top */}
      <div className="p-3 lg:p-4 space-y-1">
        <div className="hidden md:flex items-center gap-2.5 px-3 py-2.5 mb-2 text-white font-bold text-base border-b border-[#008080]/30">
          <span className="text-xl">🦷</span>
          <div className="leading-tight">
            <div>DentCare</div>
            <div className="text-[10px] text-[#E6F2F2]/70 font-normal">Patient Medical Hub</div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-colors text-left whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#008080] text-white shadow-xs'
                    : 'text-[#E6F2F2] hover:bg-[#008080]/30 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#E6F2F2]'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      item.badgeAlert
                        ? 'bg-white text-[#004D4D] border border-[#FF6F61]'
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
      </div>

      {/* Patient Card / Quick Help Bottom Footer */}
      <div className="hidden md:block p-3.5 m-3 rounded-lg bg-[#008080]/20 border border-[#008080]/40 text-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-white font-bold">Primary Care Team</span>
          <span className="text-[10px] bg-[#E6F2F2] text-[#004D4D] px-1.5 py-0.2 rounded font-semibold">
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
  );
};

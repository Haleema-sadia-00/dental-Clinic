import React, { useState, useRef, useEffect } from 'react';
import { usePatient } from '../context/PatientContext';
import {
  ShieldCheck,
  Bell,
  Lock,
  Clock,
  User,
  AlertTriangle,
  RefreshCw,
  X,
  Calendar,
  CheckCircle2,
  Sparkles,
  HeartPulse,
  Menu,
  Users,
  UserPlus,
  LogOut,
  ChevronDown,
  Shield,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    patient,
    healthMetrics,
    unreadNotificationCount,
    notifications,
    markNotificationRead,
    lockSession,
    sessionTimeoutSeconds,
    ehrSyncStatus,
    triggerEhrSync,
    setActiveTab,
    setIsGeminiChatOpen,
    setIsMobileMenuOpen,
    isAuthenticated,
    setIsAuthModalOpen,
    setAuthModalMode,
    savedPatients,
    logout,
  } = usePatient();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTimeout = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#C9DADA] px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4 max-w-full overflow-hidden">
      {/* Zone 1: Hamburger Menu Toggle & Brand */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="md:hidden p-2 rounded-xl text-[#004D4D] hover:bg-[#E6F2F2] transition-colors cursor-pointer border border-[#C9DADA] min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 active:scale-95"
          aria-label="Open mobile navigation menu"
        >
          <Menu className="w-5 h-5 text-[#004D4D]" />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 cursor-pointer select-none shrink-0" onClick={() => setActiveTab('overview')}>
          <span className="text-xl sm:text-2xl">🦷</span>
          <div className="leading-tight">
            <span className="font-extrabold text-base sm:text-lg lg:text-xl tracking-tight text-[#004D4D]">
              DentCare
            </span>
          </div>
        </div>

        <span className="hidden md:inline-block text-xs px-2 py-0.5 rounded font-medium bg-[#E6F2F2] text-[#004D4D] border border-[#C9DADA]">
          Patient Hub
        </span>
      </div>

      {/* Zone 2: HIPAA Security & EHR Status (Desktop/Tablet) */}
      <div className="hidden lg:flex items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-[#004D4D] bg-[#F8FAFA] px-2.5 py-1 rounded-md border border-[#C9DADA]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#008080]" />
          <span className="font-semibold">HIPAA Verified</span>
          <span className="text-[#3E6B6B]">· AES-GCM Vault</span>
        </div>

        <button
          onClick={() => triggerEhrSync()}
          disabled={ehrSyncStatus.isSyncing}
          className="flex items-center gap-1.5 text-[#3E6B6B] hover:text-[#004D4D] transition-colors cursor-pointer"
          title="Click to re-sync with Clinic EHR"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#008080] ${
              ehrSyncStatus.isSyncing ? 'animate-spin' : ''
            }`}
          />
          <span>EHR: {ehrSyncStatus.lastSynced.split(' ')[1] || 'Today'}</span>
        </button>

        {healthMetrics.activeAllergies.length > 0 && (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#FF6F61] text-[#004D4D] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6F61] animate-pulse"></span>
            <span>Allergy: {healthMetrics.activeAllergies[0]}</span>
          </div>
        )}
      </div>

      {/* Zone 3: Actions, AI Concierge, Notifications, Emergency */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Gemini AI Dental Concierge Quick Launcher (Desktop / Tablet) */}
        <button
          onClick={() => setIsGeminiChatOpen(true)}
          className="hidden md:flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-[#004D4D] text-white hover:bg-[#008080] transition-colors cursor-pointer shadow-xs shrink-0"
          title="Open AI Dental Wellness & Triage Assistant"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
          <span>AI Concierge</span>
        </button>

        {/* Session Inactivity Counter (Desktop / Tablet) */}
        <div
          onClick={lockSession}
          className="hidden sm:flex items-center gap-1.5 text-xs text-[#004D4D] bg-[#F8FAFA] border border-[#C9DADA] hover:border-[#008080] px-2.5 py-1.5 rounded-xl cursor-pointer transition-colors shrink-0"
          title="Click to lock session immediately (HIPAA rule)"
        >
          <Clock className="w-3.5 h-3.5 text-[#008080]" />
          <span className="tabular-nums font-mono text-[11px] sm:text-xs">
            {formatTimeout(sessionTimeoutSeconds)}
          </span>
          <Lock className="w-3 h-3 text-[#3E6B6B] hidden sm:inline" />
        </div>

        {/* Emergency Triage Button (Desktop / Tablet) */}
        <button
          onClick={() => setShowEmergencyModal(true)}
          className="hidden sm:flex text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[#FF6F61] text-[#004D4D] hover:bg-[#FF6F61]/10 transition-colors cursor-pointer items-center gap-1 shrink-0"
          title="Emergency triage"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-[#FF6F61]" />
          <span>Emergency</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
            className="relative p-2 rounded-xl text-[#004D4D] hover:bg-[#E6F2F2] transition-colors cursor-pointer border border-[#C9DADA] min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 active:scale-95"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF6F61] text-white font-bold text-[10px] rounded-full flex items-center justify-center border border-white">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-96 bg-white border border-[#C9DADA] rounded-xl shadow-2xl z-50 overflow-hidden">
              <div className="bg-[#004D4D] text-white px-4 py-3 flex items-center justify-between">
                <span className="font-semibold text-sm">Automated Alerts & Reminders</span>
                <span className="text-xs bg-[#008080] px-2 py-0.5 rounded">
                  {notifications.length} updates
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[#E6F2F2]">
                {notifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.actionUrl) {
                        setActiveTab(n.actionUrl);
                        setShowNotifications(false);
                      }
                    }}
                    className={`p-3 text-xs cursor-pointer transition-colors ${
                      n.read ? 'bg-white hover:bg-[#F8FAFA]' : 'bg-[#E6F2F2]/60 hover:bg-[#E6F2F2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5">
                        {n.type === 'wellness_reminder' && (
                          <HeartPulse className="w-3.5 h-3.5 text-[#008080]" />
                        )}
                        <span className="font-bold text-[#004D4D]">{n.title}</span>
                      </div>
                      <span className="text-[10px] text-[#3E6B6B] whitespace-nowrap">
                        {n.timestamp}
                      </span>
                    </div>
                    <p className="text-[#0F2A2A]">{n.message}</p>
                    {n.actionLabel && (
                      <div className="mt-1.5 text-[10px] font-bold text-[#008080] hover:underline flex items-center gap-1">
                        <span>{n.actionLabel}</span>
                        <span>→</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="p-2.5 bg-[#F8FAFA] border-t border-[#C9DADA] flex justify-between items-center text-xs">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    setActiveTab('wellness');
                  }}
                  className="text-[#008080] hover:text-[#004D4D] font-bold cursor-pointer"
                >
                  Recall Schedule →
                </button>
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    setActiveTab('booking');
                  }}
                  className="text-[#3E6B6B] hover:text-[#004D4D] font-semibold cursor-pointer"
                >
                  Book Visit →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Patient Profile Chip & Dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            aria-expanded={showProfileMenu}
            aria-haspopup="true"
            className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 pr-1.5 sm:pr-2.5 py-1 rounded-xl hover:bg-[#E6F2F2] cursor-pointer transition-colors border border-[#C9DADA] text-left shrink-0 min-h-[40px] active:scale-95"
            title="Account & Member Profile menu"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#008080] text-white flex items-center justify-center font-bold text-xs shrink-0 border border-white/40">
              {patient.avatarInitials}
            </div>
            <div className="hidden lg:block text-left text-xs leading-tight">
              <div className="font-bold text-[#004D4D] flex items-center gap-1">
                <span>{patient.name}</span>
                <ChevronDown className="w-3 h-3 text-[#3E6B6B]" />
              </div>
              <div className="text-[10px] text-[#3E6B6B]">{patient.id}</div>
            </div>
          </button>

          {showProfileMenu && (
            <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-72 bg-white border border-[#C9DADA] rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              {/* Profile Card Header */}
              <div className="bg-[#004D4D] text-white p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#008080] text-white font-extrabold flex items-center justify-center text-sm border-2 border-white/30">
                    {patient.avatarInitials}
                  </div>
                  <div className="truncate">
                    <div className="font-extrabold text-sm truncate">{patient.name}</div>
                    <div className="text-[11px] text-[#E6F2F2]/80 font-mono">{patient.id}</div>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11px]">
                  <span className="text-[#E6F2F2]/80">Status:</span>
                  <span className="font-bold text-emerald-300 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>{isAuthenticated ? 'Active Member' : 'Guest'}</span>
                  </span>
                </div>
              </div>

              {/* Menu Actions */}
              <div className="p-2 space-y-1 text-xs">
                {/* Mobile Quick Actions (SOS & Lock) */}
                <div className="sm:hidden grid grid-cols-2 gap-1.5 pb-2 mb-1.5 border-b border-[#E6F2F2]">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowEmergencyModal(true);
                    }}
                    className="flex items-center justify-center gap-1.5 p-2 rounded-xl text-[11px] font-bold border border-[#FF6F61] text-[#FF6F61] hover:bg-red-50"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Emergency SOS</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      lockSession();
                    }}
                    className="flex items-center justify-center gap-1.5 p-2 rounded-xl text-[11px] font-semibold border border-[#C9DADA] text-[#004D4D] hover:bg-[#F8FAFA]"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#008080]" />
                    <span>Lock ({formatTimeout(sessionTimeoutSeconds)})</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    setActiveTab('profile');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-bold text-[#004D4D] hover:bg-[#E6F2F2] transition-colors cursor-pointer text-left"
                >
                  <User className="w-4 h-4 text-[#008080]" />
                  <span>View & Edit Member Profile</span>
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setAuthModalMode('switch_patient');
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold text-[#0F2A2A] hover:bg-[#F8FAFA] hover:text-[#004D4D] transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-[#008080]" />
                    <span>Switch Patient Account</span>
                  </div>
                  <span className="text-[10px] bg-[#E6F2F2] text-[#004D4D] font-bold px-1.5 py-0.5 rounded">
                    {savedPatients.length}
                  </span>
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setAuthModalMode('sign_up');
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold text-[#0F2A2A] hover:bg-[#F8FAFA] hover:text-[#004D4D] transition-colors cursor-pointer text-left"
                >
                  <UserPlus className="w-4 h-4 text-[#008080]" />
                  <span>Register New Patient</span>
                </button>

                <div className="pt-1 border-t border-[#E6F2F2]">
                  {isAuthenticated ? (
                    <button
                      onClick={() => {
                        logout();
                        setShowProfileMenu(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-semibold text-[#FF6F61] hover:bg-red-50 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4 text-[#FF6F61]" />
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        setAuthModalMode('sign_in');
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-bold text-white bg-[#008080] hover:bg-[#004D4D] transition-colors cursor-pointer text-left"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Sign In</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Emergency Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-[#FF6F61] overflow-hidden shadow-2xl">
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#FF6F61]" />
                <h3 className="font-bold text-base">Dental Emergency Protocol</h3>
              </div>
              <button
                onClick={() => setShowEmergencyModal(false)}
                className="text-white hover:text-[#E6F2F2]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-[#0F2A2A]">
              <div className="p-3 bg-[#E6F2F2] border-l-4 border-[#008080] rounded">
                <p className="font-semibold text-[#004D4D] text-sm mb-1">
                  Floating 15-Minute Emergency Slot
                </p>
                <p>
                  DentCare reserves emergency slots every 2 hours (next available at 02:00 PM today)
                  for acute pain, severe trauma, or excessive bleeding.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-bold text-[#004D4D]">Direct Emergency Contacts:</p>
                <div className="bg-[#F8FAFA] p-3 rounded border border-[#C9DADA] space-y-1.5 font-mono">
                  <div>Clinic Hot Line: <span className="font-bold text-[#008080]">+1 (555) 336-8227</span></div>
                  <div>On-Call Dentist: <span className="font-bold text-[#008080]">Dr. Sara Khan</span></div>
                  <div>After-Hours Pager: <span className="font-bold text-[#008080]">#911-DENT</span></div>
                </div>
              </div>

              <div className="p-2.5 rounded border border-[#FF6F61] bg-white">
                <p className="font-semibold text-[#004D4D] mb-1">Important Safety Notice:</p>
                <p className="text-[11px] text-[#3E6B6B]">
                  If you experience difficulty breathing, sudden facial swelling reaching your eye,
                  or uncontrollable hemorrhaging, immediately proceed to the nearest Emergency Room.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    setShowEmergencyModal(false);
                    setActiveTab('booking');
                  }}
                  className="flex-1 bg-[#008080] hover:bg-[#004D4D] text-white py-2 rounded-lg font-semibold cursor-pointer"
                >
                  Book 02:00 PM Emergency Slot
                </button>
                <button
                  onClick={() => setShowEmergencyModal(false)}
                  className="px-4 py-2 border border-[#C9DADA] rounded-lg text-[#004D4D] font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

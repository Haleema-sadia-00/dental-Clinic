import React, { useState } from 'react';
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
  } = usePatient();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  const formatTimeout = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#C9DADA] px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
      {/* Zone 1: Brand & Role */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('overview')}>
          <span className="text-xl">🦷</span>
          <span className="font-extrabold text-lg lg:text-xl tracking-tight text-[#004D4D]">
            DentCare
          </span>
        </div>
        <span className="text-xs px-2 py-0.5 rounded font-medium bg-[#E6F2F2] text-[#004D4D] border border-[#C9DADA]">
          Patient Health Portal
        </span>
      </div>

      {/* Zone 2: HIPAA Security & EHR Status */}
      <div className="hidden md:flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5 text-[#004D4D] bg-[#F8FAFA] px-2.5 py-1 rounded-md border border-[#C9DADA]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#008080]" />
          <span className="font-semibold">HIPAA Verified</span>
          <span className="text-[#3E6B6B]">· 256-bit AES-GCM Vault</span>
        </div>

        <button
          onClick={() => triggerEhrSync()}
          disabled={ehrSyncStatus.isSyncing}
          className="flex items-center gap-1.5 text-[#3E6B6B] hover:text-[#004D4D] transition-colors cursor-pointer"
          title="Click to re-sync with Clinic EHR (OpenDental/Epic)"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#008080] ${
              ehrSyncStatus.isSyncing ? 'animate-spin' : ''
            }`}
          />
          <span>EHR Synced: {ehrSyncStatus.lastSynced.split(' ')[1] || 'Today'}</span>
        </button>

        {healthMetrics.activeAllergies.length > 0 && (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#FF6F61] text-[#004D4D] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6F61] animate-pulse"></span>
            <span>Allergy: {healthMetrics.activeAllergies[0]}</span>
          </div>
        )}
      </div>

      {/* Zone 3: Actions, Inactivity Countdown, Notifications, Profile */}
      <div className="flex items-center gap-2 lg:gap-3">
        {/* Gemini AI Dental Concierge Quick Launcher */}
        <button
          onClick={() => setIsGeminiChatOpen(true)}
          className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-[#004D4D] text-white hover:bg-[#008080] transition-colors cursor-pointer shadow-xs"
          title="Open AI Dental Wellness & Triage Assistant"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
          <span className="hidden sm:inline">AI Concierge</span>
        </button>

        {/* Session Inactivity Counter */}
        <div
          onClick={lockSession}
          className="hidden sm:flex items-center gap-1.5 text-xs text-[#004D4D] bg-[#F8FAFA] border border-[#C9DADA] hover:border-[#008080] px-2 py-1 rounded-md cursor-pointer transition-colors"
          title="Click to immediately lock session (HIPAA privacy)"
        >
          <Clock className="w-3.5 h-3.5 text-[#008080]" />
          <span className="tabular-nums font-mono font-medium">
            {formatTimeout(sessionTimeoutSeconds)}
          </span>
          <Lock className="w-3 h-3 text-[#3E6B6B]" />
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
            className="relative p-2 rounded-lg text-[#004D4D] hover:bg-[#E6F2F2] transition-colors cursor-pointer border border-[#C9DADA]"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF6F61] text-[#004D4D] font-bold text-[10px] rounded-full flex items-center justify-center border border-white">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#C9DADA] rounded-xl shadow-xl z-50 overflow-hidden">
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
                  Book Appointments →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Emergency Triage Button */}
        <button
          onClick={() => setShowEmergencyModal(true)}
          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#FF6F61] text-[#004D4D] hover:bg-[#FF6F61]/10 transition-colors cursor-pointer flex items-center gap-1"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-[#FF6F61]" />
          <span className="hidden sm:inline">Dental Emergency</span>
          <span className="sm:hidden">Urgent</span>
        </button>

        {/* Patient Profile Chip */}
        <div
          onClick={() => setActiveTab('overview')}
          className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-[#E6F2F2] cursor-pointer transition-colors border border-[#C9DADA]"
        >
          <div className="w-7 h-7 rounded-full bg-[#008080] text-white flex items-center justify-center font-bold text-xs">
            {patient.avatarInitials}
          </div>
          <div className="hidden lg:block text-left text-xs leading-tight">
            <div className="font-bold text-[#004D4D]">{patient.name}</div>
            <div className="text-[11px] text-[#3E6B6B]">{patient.id}</div>
          </div>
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

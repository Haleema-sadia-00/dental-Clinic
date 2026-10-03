import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import {
  Sparkles,
  Calendar,
  Clock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  BellRing,
  Smartphone,
  Mail,
  RefreshCw,
  MessageSquare,
  ArrowRight,
  Info,
  ChevronRight,
  Sliders,
  Send,
  Zap,
} from 'lucide-react';
import { WellnessRecallStatus } from '../types';

export const WellnessRemindersPanel: React.FC = () => {
  const {
    patient,
    healthMetrics,
    wellnessData,
    wellnessPreferences,
    updateWellnessPreferences,
    wellnessDispatchLogs,
    simulatedDaysOffset,
    setSimulatedDaysOffset,
    triggerWellnessRemindersCheck,
    quickBookWellnessCleaning,
    openGeminiChatWithMessage,
    setActiveTab,
  } = usePatient();

  const [activeSubTab, setActiveSubTab] = useState<'reminders' | 'preferences' | 'dispatch_logs'>('reminders');
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState<string | null>(null);

  const getStatusBadge = (status: WellnessRecallStatus) => {
    switch (status) {
      case 'overdue':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FF6F61] text-white flex items-center gap-1 shadow-xs animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Overdue for Cleaning</span>
          </span>
        );
      case 'due_now':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FF6F61]/20 text-[#004D4D] border border-[#FF6F61] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#FF6F61]" />
            <span>Due Now (Immediate Schedule)</span>
          </span>
        );
      case 'due_soon':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#E6F2F2] text-[#004D4D] border border-[#008080] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#008080]" />
            <span>Due in ~30 Days</span>
          </span>
        );
      case 'scheduled':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#008080] text-white flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Visit Scheduled</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#E6F2F2] text-[#004D4D] border border-[#C9DADA] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#008080]" />
            <span>Up to Date (Preventive Maintenance)</span>
          </span>
        );
    }
  };

  const handle1ClickBook = (suggestedService: string) => {
    quickBookWellnessCleaning();
    setBookingSuccessMsg(`Booked preventive cleaning with Dr. Sara Khan! Your visit is added to the clinical schedule.`);
    setTimeout(() => setBookingSuccessMsg(null), 6000);
  };

  // Milestone simulation presets
  const simulationPresets = [
    { label: 'Current State (21 Days Post-Cleaning)', days: 0, desc: 'Normal routine' },
    { label: 'Simulate +120 Days (Due in ~60 Days)', days: 120, desc: 'Early notice' },
    { label: 'Simulate +170 Days (Due in 12 Days)', days: 170, desc: 'Due soon' },
    { label: 'Simulate +230 Days (Overdue Alert)', days: 230, desc: 'Urgent recall' },
  ];

  const totalRecallDays = wellnessPreferences.recallIntervalMonths * 30.4;
  const progressPercent = Math.min(100, Math.max(0, (wellnessData.daysSinceLastVisit / totalRecallDays) * 100));

  return (
    <div className="space-y-6">
      {/* Top Banner: Proactive Dental Wellness Center */}
      <div className="bg-gradient-to-r from-[#004D4D] via-[#006666] to-[#008080] text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-48 h-48 bg-white/5 rounded-full pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 text-[#E6F2F2] border border-white/20">
                ADA Preventive Recall Engine
              </span>
              <span className="text-xs text-[#E6F2F2]/80">· Automated Clinical Intelligence</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight">
              Proactive Dental Wellness & Recall Tracker
            </h1>
            <p className="text-sm text-[#E6F2F2]/90 max-w-2xl leading-relaxed">
              Personalized prevention alerts automatically generated from your last visit date (
              <span className="font-bold underline text-white">{wellnessData.lastCleaningDate}</span>). 
              Subgingival calculus calcifies within months—routine recalls keep periodontal tissues intact.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
            <button
              onClick={() => triggerWellnessRemindersCheck()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-white text-[#004D4D] hover:bg-[#E6F2F2] shadow-sm transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#008080]" />
              <span>Run Proactive Check</span>
            </button>
            <button
              onClick={() => openGeminiChatWithMessage("When should I schedule my next dental cleaning, and why is a 6-month recall recommended for my teeth?")}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-[#004D4D] text-[#E6F2F2] hover:bg-[#0F2A2A] border border-white/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#FF6F61]" />
              <span>Ask AI Dental Assistant</span>
            </button>
          </div>
        </div>
      </div>

      {bookingSuccessMsg && (
        <div className="p-4 rounded-xl bg-[#E6F2F2] border-2 border-[#008080] text-[#004D4D] flex items-center justify-between gap-3 shadow-xs animate-in fade-in duration-300">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#008080] shrink-0" />
            <span className="text-sm font-bold">{bookingSuccessMsg}</span>
          </div>
          <button
            onClick={() => setActiveTab('booking')}
            className="text-xs font-extrabold text-[#008080] hover:text-[#004D4D] underline cursor-pointer"
          >
            Review on Calendar →
          </button>
        </div>
      )}

      {/* 4 Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Last Visit Date */}
        <div className="bg-white p-4 rounded-xl border border-[#C9DADA] shadow-xs">
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Last Cleaning Visit</span>
            <Calendar className="w-4 h-4 text-[#008080]" />
          </div>
          <div className="text-xl font-extrabold text-[#004D4D]">
            {wellnessData.lastCleaningDate}
          </div>
          <div className="text-xs text-[#3E6B6B] mt-1">
            <span className="font-bold text-[#004D4D]">{wellnessData.daysSinceLastVisit} days</span> elapsed since Ultrasonic Scaling
          </div>
        </div>

        {/* Card 2: Next Recommended Prophylaxis */}
        <div className="bg-white p-4 rounded-xl border border-[#C9DADA] shadow-xs">
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Next Target Cleaning</span>
            <Clock className="w-4 h-4 text-[#008080]" />
          </div>
          <div className="text-xl font-extrabold text-[#004D4D]">
            {wellnessData.nextProphylaxisTargetDate}
          </div>
          <div className="text-xs text-[#3E6B6B] mt-1">
            {wellnessData.daysUntilNextProphylaxis > 0 ? (
              <span>Target in <strong className="text-[#004D4D]">{wellnessData.daysUntilNextProphylaxis} days</strong></span>
            ) : (
              <span className="text-[#FF6F61] font-bold">Past due by {Math.abs(wellnessData.daysUntilNextProphylaxis)} days</span>
            )}
          </div>
        </div>

        {/* Card 3: Recall Status */}
        <div className="bg-white p-4 rounded-xl border border-[#C9DADA] shadow-xs">
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Current Recall Status</span>
            <BellRing className="w-4 h-4 text-[#008080]" />
          </div>
          <div className="mt-1">
            {getStatusBadge(wellnessData.overallRecallStatus)}
          </div>
          <div className="text-[11px] text-[#3E6B6B] mt-2">
            Based on {wellnessPreferences.recallIntervalMonths}-month ADA hygiene cycle
          </div>
        </div>

        {/* Card 4: Clinical Plaque & Periodontal Score */}
        <div className="bg-white p-4 rounded-xl border border-[#C9DADA] shadow-xs">
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Dental Health Score</span>
            <ShieldCheck className="w-4 h-4 text-[#008080]" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-[#004D4D]">{healthMetrics.dentalHealthScore}</span>
            <span className="text-xs text-[#3E6B6B]">/ 100</span>
          </div>
          <div className="text-xs text-[#008080] font-semibold mt-1">
            {healthMetrics.periodontalStatus} · Plaque: {healthMetrics.plaqueIndex}
          </div>
        </div>
      </div>

      {/* Visual Dental Recall Timeline Progress Meter */}
      <div className="bg-white border border-[#C9DADA] rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-base text-[#004D4D]">
              6-Month Dental Prophylaxis Recall Timeline
            </h3>
            <p className="text-xs text-[#3E6B6B]">
              Progression from last cleaning on {wellnessData.lastCleaningDate} to target recall date on {wellnessData.nextProphylaxisTargetDate}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs font-mono font-bold text-[#004D4D] bg-[#F8FAFA] px-2.5 py-1 rounded-md border border-[#C9DADA]">
              {Math.round(progressPercent)}% of cycle elapsed ({wellnessData.daysSinceLastVisit} / {Math.round(totalRecallDays)} days)
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-[#E6F2F2] h-3.5 rounded-full overflow-hidden p-0.5 border border-[#C9DADA]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              wellnessData.overallRecallStatus === 'overdue'
                ? 'bg-[#FF6F61]'
                : wellnessData.overallRecallStatus === 'due_now'
                ? 'bg-amber-500'
                : 'bg-[#008080]'
            }`}
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>

        {/* Milestone markers along the recall timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-3 border-t border-[#E6F2F2] text-xs">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1 font-bold text-[#004D4D]">
              <span className="w-2 h-2 rounded-full bg-[#008080]"></span>
              <span>Month 0: Scaling Complete</span>
            </div>
            <p className="text-[11px] text-[#3E6B6B]">Sep 12 · Calculus debrided, polish applied</p>
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center gap-1 font-bold text-[#004D4D]">
              <span className="w-2 h-2 rounded-full bg-[#008080]"></span>
              <span>Month 1: Sensitivity Watch</span>
            </div>
            <p className="text-[11px] text-[#3E6B6B]">Oct 12 · Tooth 47 cold response surveillance</p>
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center gap-1 font-bold text-[#004D4D]">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>Month 5: Early Notice</span>
            </div>
            <p className="text-[11px] text-[#3E6B6B]">Feb 12 · Automated SMS & Portal early reserve</p>
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center gap-1 font-bold text-[#004D4D]">
              <span className="w-2 h-2 rounded-full bg-[#FF6F61]"></span>
              <span>Month 6: Prophylaxis Due</span>
            </div>
            <p className="text-[11px] text-[#3E6B6B]">Mar 12 · Bitewings & Ultrasonic cleaning</p>
          </div>
        </div>
      </div>

      {/* Interactive Milestone Simulator Bar */}
      <div className="bg-[#F8FAFA] border-2 border-dashed border-[#008080]/40 rounded-2xl p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#008080]" />
            <h4 className="font-extrabold text-sm text-[#004D4D]">
              Proactive Recall Simulation Lab
            </h4>
          </div>
          <span className="text-xs text-[#3E6B6B]">
            Simulate time elapsed from last visit date to preview how notifications trigger.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {simulationPresets.map(preset => {
            const isSelected = simulatedDaysOffset === preset.days;
            return (
              <button
                key={preset.days}
                onClick={() => {
                  setSimulatedDaysOffset(preset.days);
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#008080] text-white border-[#008080] shadow-xs'
                    : 'bg-white text-[#004D4D] border-[#C9DADA] hover:border-[#008080]'
                }`}
              >
                <div className="font-bold text-xs truncate">{preset.label}</div>
                <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-[#E6F2F2]' : 'text-[#3E6B6B]'}`}>
                  {preset.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-Tab Navigation: Reminders vs Preferences vs Dispatch Logs */}
      <div className="flex border-b border-[#C9DADA] gap-2 sm:gap-6 text-xs sm:text-sm font-semibold overflow-x-auto no-scrollbar whitespace-nowrap pb-1">
        <button
          onClick={() => setActiveSubTab('reminders')}
          className={`pb-2.5 px-1 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeSubTab === 'reminders'
              ? 'border-[#008080] text-[#004D4D]'
              : 'border-transparent text-[#3E6B6B] hover:text-[#004D4D]'
          }`}
        >
          <BellRing className="w-4 h-4" />
          <span>Active Reminders ({wellnessData.reminders.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('preferences')}
          className={`pb-2.5 px-1 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeSubTab === 'preferences'
              ? 'border-[#008080] text-[#004D4D]'
              : 'border-transparent text-[#3E6B6B] hover:text-[#004D4D]'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Preferences & Timing</span>
        </button>

        <button
          onClick={() => setActiveSubTab('dispatch_logs')}
          className={`pb-2.5 px-1 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
            activeSubTab === 'dispatch_logs'
              ? 'border-[#008080] text-[#004D4D]'
              : 'border-transparent text-[#3E6B6B] hover:text-[#004D4D]'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>Multi-Channel Logs</span>
        </button>
      </div>

      {/* Sub-Tab 1: Active Wellness Reminders */}
      {activeSubTab === 'reminders' && (
        <div className="space-y-4">
          {wellnessData.reminders.map(reminder => (
            <div
              key={reminder.id}
              className={`bg-white rounded-2xl p-5 border transition-shadow shadow-xs ${
                reminder.priority === 'urgent'
                  ? 'border-l-4 border-l-[#FF6F61] border-t border-r border-b border-[#C9DADA]'
                  : reminder.priority === 'high'
                  ? 'border-l-4 border-l-amber-500 border-t border-r border-b border-[#C9DADA]'
                  : 'border-l-4 border-l-[#008080] border-t border-r border-b border-[#C9DADA]'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                        reminder.priority === 'urgent'
                          ? 'bg-[#FF6F61] text-white'
                          : reminder.priority === 'high'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-[#E6F2F2] text-[#004D4D]'
                      }`}
                    >
                      {reminder.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-[#3E6B6B] whitespace-nowrap">
                      Last visit: <strong className="text-[#004D4D]">{reminder.lastVisitDate}</strong> ({reminder.daysSinceLastVisit}d ago)
                    </span>
                    <span className="text-xs text-[#3E6B6B] whitespace-nowrap">
                      Target: <strong className="text-[#004D4D]">{reminder.targetDate}</strong>
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-[#004D4D] break-words">
                    {reminder.title}
                  </h4>

                  <p className="text-xs text-[#0F2A2A] leading-relaxed">
                    {reminder.description}
                  </p>

                  {/* Clinical Rationale Box */}
                  <div className="p-3 bg-[#F8FAFA] rounded-xl border border-[#C9DADA] text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[#004D4D]">
                      <Info className="w-3.5 h-3.5 text-[#008080]" />
                      <span>Clinical Justification:</span>
                    </div>
                    <p className="text-[#3E6B6B] leading-normal text-[11px]">
                      {reminder.clinicalRationale}
                    </p>
                    <div className="text-[10px] text-[#008080] font-medium pt-1">
                      📚 {reminder.adaGuidelineReference}
                    </div>
                  </div>
                </div>

                {/* Actions Box */}
                <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 justify-end lg:w-56">
                  {reminder.type === 'cleaning_prophylaxis' || reminder.type === 'oral_exam_checkup' ? (
                    <button
                      onClick={() => handle1ClickBook(reminder.suggestedService)}
                      className="w-full bg-[#008080] hover:bg-[#004D4D] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{reminder.actionLabel}</span>
                    </button>
                  ) : reminder.type === 'tooth_monitoring' ? (
                    <button
                      onClick={() => setActiveTab('tooth_map')}
                      className="w-full bg-[#008080] hover:bg-[#004D4D] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Inspect Tooth 47 Chart</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveTab('overview')}
                      className="w-full border border-[#008080] text-[#004D4D] hover:bg-[#E6F2F2] text-xs font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                    >
                      <span>Check Flossing Streak</span>
                    </button>
                  )}

                  <button
                    onClick={() =>
                      openGeminiChatWithMessage(
                        `Can you explain the clinical reason for the reminder: "${reminder.title}" based on my last visit on ${reminder.lastVisitDate}?`
                      )
                    }
                    className="w-full border border-[#C9DADA] hover:border-[#008080] text-[#004D4D] text-xs font-semibold py-2 px-3 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
                    <span>Ask AI Assistant</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sub-Tab 2: Reminder Preferences Settings */}
      {activeSubTab === 'preferences' && (
        <div className="bg-white border border-[#C9DADA] rounded-2xl p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-bold text-[#004D4D]">
              Recall Cadence & Notification Channel Preferences
            </h3>
            <p className="text-xs text-[#3E6B6B]">
              Configure how and when DentCare generates automated check-up reminders based on your dental records.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Setting: Recall Frequency */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-[#004D4D]">
                Recommended Recall Cadence:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { months: 3, label: '3 Months (High Periodontal Risk)' },
                  { months: 4, label: '4 Months (Restorative Watch)' },
                  { months: 6, label: '6 Months (Standard ADA Prophylaxis)' },
                  { months: 12, label: '12 Months (Low Caries Risk)' },
                ].map(opt => (
                  <button
                    key={opt.months}
                    onClick={() => updateWellnessPreferences({ recallIntervalMonths: opt.months })}
                    className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      wellnessPreferences.recallIntervalMonths === opt.months
                        ? 'bg-[#008080] text-white border-[#008080]'
                        : 'bg-[#F8FAFA] text-[#004D4D] border-[#C9DADA] hover:bg-[#E6F2F2]'
                    }`}
                  >
                    <div>{opt.months} Months</div>
                    <div className={`text-[10px] mt-0.5 font-normal ${wellnessPreferences.recallIntervalMonths === opt.months ? 'text-[#E6F2F2]' : 'text-[#3E6B6B]'}`}>
                      {opt.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Setting: Preferred Dentist */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-[#004D4D]">
                Preferred Hygienist / Dentist for Prophylaxis:
              </label>
              <select
                value={wellnessPreferences.preferredDentist}
                onChange={e => updateWellnessPreferences({ preferredDentist: e.target.value })}
                className="w-full text-xs font-semibold p-2.5 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-[#004D4D] focus:border-[#008080] outline-hidden cursor-pointer"
              >
                <option value="Dr. Sara Khan, DDS">Dr. Sara Khan, DDS (Lead Endodontist & Surgeon)</option>
                <option value="Dr. Omar Ali, BDS, MDS">Dr. Omar Ali, BDS, MDS (Restorative Dentist)</option>
                <option value="First Available Certified Hygienist">First Available Certified Hygienist</option>
              </select>

              {/* Setting: Preferred Time of Day */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-[#004D4D] mb-1.5">
                  Preferred Appointment Window:
                </label>
                <div className="flex gap-2">
                  {['morning', 'afternoon', 'any'].map(timeSlot => (
                    <button
                      key={timeSlot}
                      onClick={() => updateWellnessPreferences({ preferredTimeOfDay: timeSlot as any })}
                      className={`flex-1 py-2 text-xs font-semibold rounded-lg border capitalize transition-colors cursor-pointer ${
                        wellnessPreferences.preferredTimeOfDay === timeSlot
                          ? 'bg-[#008080] text-white border-[#008080]'
                          : 'bg-[#F8FAFA] text-[#004D4D] border-[#C9DADA] hover:bg-[#E6F2F2]'
                      }`}
                    >
                      {timeSlot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Setting: Notification Delivery Channels */}
          <div className="pt-4 border-t border-[#E6F2F2]">
            <label className="block text-xs font-bold text-[#004D4D] mb-3">
              Active Reminder Delivery Channels:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-3 p-3 bg-[#F8FAFA] border border-[#C9DADA] rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={wellnessPreferences.channels.inPortal}
                  onChange={e =>
                    updateWellnessPreferences({
                      channels: { ...wellnessPreferences.channels, inPortal: e.target.checked },
                    })
                  }
                  className="rounded text-[#008080] focus:ring-[#008080] w-4 h-4 cursor-pointer"
                />
                <div>
                  <div className="text-xs font-bold text-[#004D4D]">In-Portal Push Notification</div>
                  <div className="text-[10px] text-[#3E6B6B]">DentCare Dashboard & Bell banner</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-[#F8FAFA] border border-[#C9DADA] rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={wellnessPreferences.channels.sms}
                  onChange={e =>
                    updateWellnessPreferences({
                      channels: { ...wellnessPreferences.channels, sms: e.target.checked },
                    })
                  }
                  className="rounded text-[#008080] focus:ring-[#008080] w-4 h-4 cursor-pointer"
                />
                <div>
                  <div className="text-xs font-bold text-[#004D4D]">SMS Text Notification</div>
                  <div className="text-[10px] text-[#3E6B6B]">{patient.phone}</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-[#F8FAFA] border border-[#C9DADA] rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={wellnessPreferences.channels.email}
                  onChange={e =>
                    updateWellnessPreferences({
                      channels: { ...wellnessPreferences.channels, email: e.target.checked },
                    })
                  }
                  className="rounded text-[#008080] focus:ring-[#008080] w-4 h-4 cursor-pointer"
                />
                <div>
                  <div className="text-xs font-bold text-[#004D4D]">Email Dispatch</div>
                  <div className="text-[10px] text-[#3E6B6B]">{patient.email}</div>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Simulated Multi-Channel Dispatches */}
      {activeSubTab === 'dispatch_logs' && (
        <div className="bg-white border border-[#C9DADA] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#004D4D]">
                Automated Multi-Channel Dispatch Logs
              </h3>
              <p className="text-xs text-[#3E6B6B]">
                HIPAA-compliant logs of automated SMS, Email, and in-portal proactive reminders generated from last visit dates.
              </p>
            </div>
            <button
              onClick={() => triggerWellnessRemindersCheck()}
              className="text-xs font-bold text-[#008080] hover:text-[#004D4D] flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Simulate Fresh Dispatch</span>
            </button>
          </div>

          <div className="divide-y divide-[#E6F2F2]">
            {wellnessDispatchLogs.map(log => (
              <div key={log.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#E6F2F2] flex items-center justify-center shrink-0 mt-0.5 text-[#004D4D]">
                    {log.channel === 'sms' ? (
                      <Smartphone className="w-4 h-4 text-[#008080]" />
                    ) : log.channel === 'email' ? (
                      <Mail className="w-4 h-4 text-[#008080]" />
                    ) : (
                      <BellRing className="w-4 h-4 text-[#008080]" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#004D4D]">{log.title}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-mono uppercase bg-[#F8FAFA] text-[#3E6B6B] border border-[#C9DADA]">
                        {log.channel.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-[#0F2A2A] mt-0.5 leading-relaxed">
                      "{log.snippet}"
                    </p>
                    <div className="text-[10px] text-[#3E6B6B] mt-1">
                      Recipient: <span className="font-mono text-[#004D4D]">{log.recipient}</span> · {log.timestamp}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ✓ {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

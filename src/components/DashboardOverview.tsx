import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import {
  Calendar,
  CreditCard,
  Pill,
  Clock,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  ShieldCheck,
  Activity,
  QrCode,
  ArrowUpRight,
  Sparkles,
  HeartPulse,
  BellRing,
} from 'lucide-react';

export const DashboardOverview: React.FC = () => {
  const {
    patient,
    healthMetrics,
    appointments,
    pendingBalanceTotal,
    prescriptions,
    wellnessData,
    wellnessPreferences,
    quickBookWellnessCleaning,
    openGeminiChatWithMessage,
    setActiveTab,
    lockSlot,
    slotLockSecondsRemaining,
    bookAppointment,
    checkInAppointment,
  } = usePatient();

  // 1-Click Smart Booking quick widget state (from PRD page 6)
  const [selectedService, setSelectedService] = useState('RCT');
  const [selectedSlot, setSelectedSlot] = useState('11:30');
  const [quickBookingSuccess, setQuickBookingSuccess] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [wellnessBookSuccess, setWellnessBookSuccess] = useState(false);

  // Next upcoming appointment
  const nextApt = appointments.find(
    a => a.status === 'confirmed' || a.status === 'booked' || a.status === 'checked_in'
  );

  const handleQuickBook = () => {
    bookAppointment(
      selectedService === 'RCT'
        ? 'Root Canal Therapy (RCT)'
        : selectedService === 'Orthodontics'
        ? 'Orthodontic Consultation'
        : 'Cosmetic Veneers',
      '2026-10-15',
      selectedSlot + ' AM',
      'Dr. Sara Khan',
      'Endodontist',
      selectedService === 'RCT' ? 320 : 150
    );
    setQuickBookingSuccess(true);
    setTimeout(() => setQuickBookingSuccess(false), 5000);
  };

  const formatLockTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-6">
      {/* Critical Allergy Alert Banner (Matching PRD Rule: Coral border/dot with Deep Teal text) */}
      {healthMetrics.activeAllergies.length > 0 && (
        <div className="bg-white border-l-4 border-l-[#FF6F61] border border-[#C9DADA] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#FF6F61]/15 border border-[#FF6F61] flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4 text-[#004D4D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#004D4D]">
                  Critical Clinical Allergy Alert
                </span>
                <span className="w-2 h-2 rounded-full bg-[#FF6F61]"></span>
              </div>
              <p className="text-sm font-semibold text-[#004D4D] mt-0.5">
                Documented Penicillin / Amoxicillin Hypersensitivity
              </p>
              <p className="text-xs text-[#3E6B6B]">
                Staff & Pharmacists are alerted. Beta-lactam antibiotics require clinical substitution
                (e.g., Clindamycin 300mg).
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('records')}
            className="text-xs font-semibold text-[#008080] hover:text-[#004D4D] underline whitespace-nowrap self-end sm:self-center cursor-pointer"
          >
            View E2EE Allergy Record →
          </button>
        </div>
      )}

      {/* Top 4 Stats Grid (Matching PRD Exact Layout) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Stat 1: Next Visit */}
        <div
          onClick={() => setActiveTab('booking')}
          className="bg-[#E6F2F2] rounded-xl p-3.5 border-l-4 border-[#008080] cursor-pointer hover:shadow-xs transition-shadow"
        >
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Next visit</span>
            <Calendar className="w-3.5 h-3.5 text-[#008080]" />
          </div>
          <div className="font-extrabold text-lg text-[#004D4D] tabular-nums">
            {nextApt ? `${nextApt.date.split('-')[1]}/${nextApt.date.split('-')[2]} ${nextApt.time}` : 'Oct 8, 11:30'}
          </div>
          <div className="text-[11px] text-[#004D4D] font-medium truncate mt-0.5">
            {nextApt?.dentistName || 'Dr. Sara Khan'} · Chair 2
          </div>
        </div>

        {/* Stat 2: Pending Invoice (Coral Border from PRD) */}
        <div
          onClick={() => setActiveTab('billing')}
          className="bg-white rounded-xl p-3.5 border-l-4 border-[#FF6F61] border-t border-r border-b border-[#C9DADA] cursor-pointer hover:shadow-xs transition-shadow"
        >
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Pending balance</span>
            <CreditCard className="w-3.5 h-3.5 text-[#FF6F61]" />
          </div>
          <div className="font-extrabold text-lg text-[#004D4D] tabular-nums">
            ${pendingBalanceTotal.toFixed(0)}
          </div>
          <div className="text-[11px] text-[#004D4D] font-medium mt-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6F61]"></span>
            <span>Statement INV-0912</span>
          </div>
        </div>

        {/* Stat 3: Prescriptions */}
        <div
          onClick={() => setActiveTab('prescriptions')}
          className="bg-[#E6F2F2] rounded-xl p-3.5 border-l-4 border-[#008080] cursor-pointer hover:shadow-xs transition-shadow"
        >
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Prescriptions</span>
            <Pill className="w-3.5 h-3.5 text-[#008080]" />
          </div>
          <div className="font-extrabold text-lg text-[#004D4D] tabular-nums">
            {prescriptions.filter(p => p.status === 'active').length} Active
          </div>
          <div className="text-[11px] text-[#004D4D] font-medium mt-0.5">
            1 dose scheduled tonight
          </div>
        </div>

        {/* Stat 4: Last Visit */}
        <div
          onClick={() => setActiveTab('wellness')}
          className="bg-[#E6F2F2] rounded-xl p-3.5 border-l-4 border-[#008080] cursor-pointer hover:shadow-xs transition-shadow"
        >
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Last visit</span>
            <Clock className="w-3.5 h-3.5 text-[#008080]" />
          </div>
          <div className="font-extrabold text-lg text-[#004D4D]">
            {wellnessData.lastCleaningDate.split('-')[1]}/{wellnessData.lastCleaningDate.split('-')[2]}
          </div>
          <div className="text-[11px] text-[#004D4D] font-medium mt-0.5 truncate">
            {wellnessData.daysSinceLastVisit} days ago · Recalls Active
          </div>
        </div>
      </div>

      {/* PROACTIVE WELLNESS & DENTAL CLEANING RECALL BANNER (Grounded on Last Visit Date) */}
      <div className="bg-white border-2 border-[#008080]/30 rounded-2xl p-5 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E6F2F2] text-[#004D4D] border border-[#008080] flex items-center gap-1">
                <HeartPulse className="w-3 h-3 text-[#008080]" />
                <span>Proactive Wellness Notification</span>
              </span>
              <span className="text-xs text-[#3E6B6B]">
                Last cleaning: <strong className="text-[#004D4D]">{wellnessData.lastCleaningDate}</strong> ({wellnessData.daysSinceLastVisit} days ago)
              </span>
              {wellnessData.overallRecallStatus === 'overdue' ? (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FF6F61] text-white">
                  Overdue
                </span>
              ) : wellnessData.overallRecallStatus === 'due_now' ? (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white">
                  Due Now
                </span>
              ) : (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  On Track
                </span>
              )}
            </div>

            <h3 className="text-base font-extrabold text-[#004D4D] flex items-center gap-2">
              <span>Next Routine Dental Cleaning & Exam:</span>
              <span className="underline decoration-[#008080] decoration-2">{wellnessData.nextProphylaxisTargetDate}</span>
              {wellnessData.daysUntilNextProphylaxis > 0 ? (
                <span className="text-xs font-normal text-[#3E6B6B]">({wellnessData.daysUntilNextProphylaxis} days remaining)</span>
              ) : (
                <span className="text-xs font-bold text-[#FF6F61]">(Recall Due!)</span>
              )}
            </h3>

            <p className="text-xs text-[#3E6B6B] leading-relaxed">
              Based on your ADA 6-month preventive schedule, periodic ultrasonic scaling removes hardened calculus that toothbrushes cannot reach. Regular cleanings preserve your <strong className="text-[#004D4D]">88/100 dental health score</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 justify-end sm:min-w-[220px]">
            <button
              onClick={() => {
                quickBookWellnessCleaning();
                setWellnessBookSuccess(true);
                setTimeout(() => setWellnessBookSuccess(false), 5000);
              }}
              className="bg-[#008080] hover:bg-[#004D4D] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Schedule 6-Mo Prophylaxis</span>
            </button>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  openGeminiChatWithMessage(
                    `When is my next dental cleaning due based on my last visit date (${wellnessData.lastCleaningDate}), and why is professional scaling required every 6 months?`
                  )
                }
                className="flex-1 border border-[#008080] hover:bg-[#E6F2F2] text-[#004D4D] text-xs font-semibold py-2 px-3 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
                <span>Ask AI Assistant</span>
              </button>

              <button
                onClick={() => setActiveTab('wellness')}
                className="border border-[#C9DADA] hover:border-[#008080] text-[#004D4D] text-xs font-semibold py-2 px-3 rounded-xl transition-colors cursor-pointer"
                title="Open Wellness & Recalls Hub"
              >
                Recall Hub →
              </button>
            </div>
          </div>
        </div>

        {wellnessBookSuccess && (
          <div className="mt-3 p-2 bg-[#E6F2F2] rounded-lg border border-[#008080] text-xs font-bold text-[#004D4D] flex items-center gap-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-[#008080]" />
            <span>Preventive cleaning appointment scheduled on clinic calendar!</span>
          </div>
        )}
      </div>

      {/* Main 2-Column Split: Clinical Queue / Upcoming Visit + 1-Click Smart Booking */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Live Queue Status & Health Metrics */}
        <div className="lg:col-span-2 space-y-6">
          {/* Live Clinic Queue Card (From PRD Step 2 & 3: Waiting Lounge & Check-in) */}
          <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E6F2F2]">
              <div>
                <h3 className="font-bold text-base text-[#004D4D]">Live Clinic Visit & Queue Tracker</h3>
                <p className="text-xs text-[#3E6B6B]">
                  Real-time synchronization with Reception Front Desk
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowQrModal(true)}
                  className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#C9DADA] bg-[#F8FAFA] text-[#004D4D] hover:bg-[#E6F2F2] cursor-pointer transition-colors"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#008080]" />
                  <span>Check-In QR</span>
                </button>
              </div>
            </div>

            {nextApt?.status === 'checked_in' ? (
              <div className="p-4 rounded-xl bg-[#E6F2F2] border border-[#008080] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#008080] animate-ping"></span>
                    <span className="font-bold text-[#004D4D] text-sm">
                      You are Checked In · Waiting Lounge
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#008080] text-white">
                    Queue Position #{nextApt.queuePosition || 2}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-white p-2 rounded-lg border border-[#C9DADA]">
                    <div className="text-[#3E6B6B] text-[10px]">Estimated Wait</div>
                    <div className="font-bold text-sm text-[#004D4D]">
                      ~{nextApt.estimatedWaitMinutes || 8} min
                    </div>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-[#C9DADA]">
                    <div className="text-[#3E6B6B] text-[10px]">Assigned Doctor</div>
                    <div className="font-bold text-xs text-[#004D4D] truncate">
                      {nextApt.dentistName}
                    </div>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-[#C9DADA]">
                    <div className="text-[#3E6B6B] text-[10px]">Chair Station</div>
                    <div className="font-bold text-sm text-[#004D4D]">
                      Chair {nextApt.chairNumber || 2}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#004D4D]">
                  ✨ Dr. Sara is finishing sterilizing tools. Your phone will buzz when your token is called to the chair.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F8FAFA] border border-[#C9DADA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#004D4D]">
                      Confirmed Appointment: {nextApt?.date || 'Oct 8, 2026'}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D] font-semibold">
                      {nextApt?.time || '11:30 AM'}
                    </span>
                  </div>
                  <p className="text-xs text-[#3E6B6B]">
                    {nextApt?.service || 'Root Canal Therapy'} with {nextApt?.dentistName || 'Dr. Sara Khan'}
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {nextApt && (
                    <button
                      onClick={() => checkInAppointment(nextApt.id)}
                      className="flex-1 sm:flex-none text-xs font-bold bg-[#008080] hover:bg-[#004D4D] text-white px-4 py-2 rounded-lg cursor-pointer transition-colors"
                    >
                      I Have Arrived (Express Check-in)
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('booking')}
                    className="text-xs font-semibold border border-[#C9DADA] hover:border-[#008080] px-3 py-2 rounded-lg text-[#004D4D] cursor-pointer"
                  >
                    Reschedule
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Key Dental Health Metrics At A Glance */}
          <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-[#004D4D]">Dental Health Metrics & EHR Vitality</h3>
                <p className="text-xs text-[#3E6B6B]">
                  Diagnostic metrics synchronized with ADA standards
                </p>
              </div>
              <button
                onClick={() => setActiveTab('records')}
                className="text-xs font-semibold text-[#008080] hover:text-[#004D4D] flex items-center gap-1 cursor-pointer"
              >
                <span>Full EHR Records</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              {/* Score Metric */}
              <div className="bg-[#F8FAFA] p-3.5 rounded-xl border border-[#C9DADA]">
                <div className="text-xs text-[#3E6B6B] mb-1">Dental Health Index</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-[#004D4D] tabular-nums">
                    {healthMetrics.dentalHealthScore}
                  </span>
                  <span className="text-xs text-[#3E6B6B]">/ 100</span>
                </div>
                <div className="w-full bg-[#E6F2F2] h-2 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-[#008080] h-full rounded-full transition-all"
                    style={{ width: `${healthMetrics.dentalHealthScore}%` }}
                  ></div>
                </div>
                <div className="text-[10px] text-[#008080] font-semibold mt-1">
                  Optimal gingival health
                </div>
              </div>

              {/* Periodontal Status */}
              <div className="bg-[#F8FAFA] p-3.5 rounded-xl border border-[#C9DADA]">
                <div className="text-xs text-[#3E6B6B] mb-1">Periodontal Health</div>
                <div className="text-sm font-bold text-[#004D4D]">
                  {healthMetrics.periodontalStatus}
                </div>
                <div className="text-[11px] text-[#3E6B6B] mt-2">
                  Pocket depths: 2-3mm
                </div>
                <div className="text-[10px] text-[#008080] font-medium mt-1">
                  Plaque index: {healthMetrics.plaqueIndex}
                </div>
              </div>

              {/* Adherence Streak */}
              <div className="bg-[#F8FAFA] p-3.5 rounded-xl border border-[#C9DADA]">
                <div className="text-xs text-[#3E6B6B] mb-1">Hygiene Adherence</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-[#004D4D] tabular-nums">
                    {healthMetrics.flossingStreakDays}
                  </span>
                  <span className="text-xs text-[#3E6B6B]">days streak</span>
                </div>
                <div className="text-[11px] text-[#3E6B6B] mt-2">
                  Brushing & Flossing logged
                </div>
                <div className="text-[10px] text-[#008080] font-medium mt-1">
                  Last scaling: {healthMetrics.lastScalingDate}
                </div>
              </div>
            </div>

            {/* Quick Teaser for Interactive FDI Tooth Map */}
            <div
              onClick={() => setActiveTab('tooth_map')}
              className="p-3 bg-[#E6F2F2] hover:bg-[#E6F2F2]/80 border border-[#008080]/30 rounded-xl cursor-pointer flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">🦷</span>
                <div className="text-xs">
                  <div className="font-bold text-[#004D4D]">
                    Interactive FDI Tooth Map Chart Available
                  </div>
                  <div className="text-[#3E6B6B]">
                    32 adult teeth charted: Tooth 46 (RCT Active), Tooth 26 (Composite Filling), Tooth 47 (Watch)
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#008080] whitespace-nowrap">
                Open Tooth Map →
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: 1-Click Smart Self-Booking (Matches PRD Section 4 Patient Preview) */}
        <div className="space-y-6">
          <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E6F2F2]">
              <h3 className="font-bold text-base text-[#004D4D]">1-Click Smart Booking</h3>
              <span className="text-[11px] font-semibold text-[#008080] bg-[#E6F2F2] px-2 py-0.5 rounded">
                Self-Portal
              </span>
            </div>

            <p className="text-xs text-[#3E6B6B] mb-3">
              Fast-track chair allocation with optimistic slot locking.
            </p>

            {/* Service Choice */}
            <div className="mb-4">
              <label className="block text-xs font-bold text-[#004D4D] mb-1.5">
                Select Procedure:
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {['RCT', 'Orthodontics', 'Veneers'].map(service => (
                  <button
                    key={service}
                    onClick={() => setSelectedService(service)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                      selectedService === service
                        ? 'bg-[#008080] text-white border-[#008080]'
                        : 'bg-white text-[#004D4D] border-[#008080] hover:bg-[#E6F2F2]'
                    }`}
                  >
                    {service}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slots with 5-minute Lock indicator */}
            <div className="mb-4">
              <label className="block text-xs font-bold text-[#004D4D] mb-1.5">
                Available Times (Oct 15, 2026):
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { time: '10:00', available: true },
                  { time: '11:30', available: true },
                  { time: '02:00', available: false, label: 'Taken' },
                  { time: '04:30', available: true },
                ].map(slot => (
                  <button
                    key={slot.time}
                    disabled={!slot.available}
                    onClick={() => {
                      setSelectedSlot(slot.time);
                      lockSlot('slot-' + slot.time, selectedService, '2026-10-15', slot.time, 'doc-sara');
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-colors cursor-pointer ${
                      !slot.available
                        ? 'opacity-40 line-through bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed'
                        : selectedSlot === slot.time
                        ? 'bg-[#008080] text-white border-[#008080]'
                        : 'bg-white text-[#004D4D] border-[#008080] hover:bg-[#E6F2F2]'
                    }`}
                  >
                    {slot.time} {slot.label ? `(${slot.label})` : 'AM'}
                  </button>
                ))}
              </div>
            </div>

            {/* Lock Countdown Display (PRD Feature) */}
            <div className="bg-[#F8FAFA] p-2.5 rounded-lg border border-[#C9DADA] mb-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#3E6B6B]">Optimistic Lock:</span>
                <span className="font-mono font-bold text-[#004D4D] tabular-nums">
                  Slot locked for {formatLockTimer(slotLockSecondsRemaining)}
                </span>
              </div>
              <div className="text-[10px] text-[#3E6B6B] mt-0.5">
                Prevents double-booking while you review.
              </div>
            </div>

            {/* Action */}
            <button
              onClick={handleQuickBook}
              className="w-full bg-[#008080] hover:bg-[#004D4D] text-white font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer shadow-xs"
            >
              Confirm in 1 tap
            </button>

            {quickBookingSuccess && (
              <div className="mt-3 p-2.5 bg-[#E6F2F2] border border-[#008080] rounded-lg text-xs text-[#004D4D] font-semibold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-[#008080]" />
                <span>Booked! SMS reminder & calendar invite sent.</span>
              </div>
            )}
          </div>

          {/* Direct Messaging Care Team Teaser */}
          <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#004D4D]">Care Team Direct Line</h3>
              <span className="text-[10px] text-[#008080] font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>E2EE Encrypted</span>
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B]">
              Directly message Dr. Sara Khan or Front Desk regarding symptoms, post-op care, or prescription refills.
            </p>
            <button
              onClick={() => setActiveTab('messaging')}
              className="w-full border border-[#008080] text-[#004D4D] hover:bg-[#E6F2F2] font-semibold py-2 px-3 rounded-lg text-xs cursor-pointer transition-colors"
            >
              Open Encrypted Message Thread →
            </button>
          </div>
        </div>
      </div>

      {/* Express Check-In QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 text-center space-y-4 border border-[#C9DADA] shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-[#E6F2F2]">
              <h3 className="font-bold text-[#004D4D]">Clinic Touchless Check-in QR</h3>
              <button
                onClick={() => setShowQrModal(false)}
                className="text-xs text-[#3E6B6B] hover:text-[#004D4D]"
              >
                ✕
              </button>
            </div>
            <div className="bg-[#F8FAFA] p-4 rounded-xl border border-[#C9DADA] inline-block">
              {/* Visual Simulated High-Contrast QR Code */}
              <div className="w-44 h-44 bg-white border-2 border-[#004D4D] p-2 flex flex-col justify-between mx-auto shadow-xs">
                <div className="flex justify-between">
                  <div className="w-10 h-10 border-4 border-[#004D4D] p-1 flex items-center justify-center">
                    <div className="w-4 h-4 bg-[#004D4D]"></div>
                  </div>
                  <div className="w-10 h-10 border-4 border-[#004D4D] p-1 flex items-center justify-center">
                    <div className="w-4 h-4 bg-[#004D4D]"></div>
                  </div>
                </div>
                <div className="text-center font-mono text-[9px] text-[#004D4D] font-bold">
                  PT-88201 · ALI RAZA
                </div>
                <div className="flex justify-between">
                  <div className="w-10 h-10 border-4 border-[#004D4D] p-1 flex items-center justify-center">
                    <div className="w-4 h-4 bg-[#004D4D]"></div>
                  </div>
                  <div className="w-10 h-10 border border-dashed border-[#008080] flex items-center justify-center text-[10px] font-bold text-[#008080]">
                    2026
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs text-[#3E6B6B]">
              Scan this code at the reception kiosk scanner or show to the front desk coordinator.
            </p>
            <button
              onClick={() => {
                if (nextApt) checkInAppointment(nextApt.id);
                setShowQrModal(false);
              }}
              className="w-full bg-[#008080] hover:bg-[#004D4D] text-white py-2 rounded-lg text-xs font-bold cursor-pointer"
            >
              Simulate Scan & Arrival Check-in
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

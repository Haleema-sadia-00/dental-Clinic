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
  Smile,
  MessageSquare,
  User,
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

  const totalRecallDays = wellnessPreferences.recallIntervalMonths * 30.4;
  const progressPercent = Math.min(100, Math.max(0, (wellnessData.daysSinceLastVisit / totalRecallDays) * 100));

  return (
    <div className="space-y-5 sm:space-y-6 pb-20 md:pb-6">
      {/* Calm Patient Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-[#C9DADA] shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#3E6B6B] mb-0.5">
            <span>Saturday, October 3, 2026</span>
            <span>·</span>
            <span>DentCare Clinical Hub</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#004D4D] tracking-tight">
            Welcome back, {patient.name}
          </h1>
          <p className="text-xs text-[#3E6B6B] mt-1">
            Primary Dentist: <span className="font-bold text-[#004D4D]">Dr. Sara Khan, DDS</span> · Operatory Chair #2
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
          <button
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#F8FAFA] border border-[#C9DADA] text-[#004D4D] hover:bg-[#E6F2F2] hover:border-[#008080] transition-all cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-[#008080]" />
            <span>Profile & Insurance</span>
          </button>

          <button
            onClick={() => setActiveTab('wellness')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#E6F2F2] text-[#004D4D] border border-[#008080]/30 hover:bg-[#008080] hover:text-white transition-all cursor-pointer"
          >
            <HeartPulse className="w-3.5 h-3.5 text-[#008080]" />
            <span>Recall Status</span>
          </button>

          <button
            onClick={() => openGeminiChatWithMessage("Review my dental records and tell me what preventive care is recommended next.")}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#004D4D] text-white hover:bg-[#008080] shadow-xs transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
            <span className="hidden sm:inline">Ask AI Assistant</span>
            <span className="sm:hidden">AI Assistant</span>
          </button>
        </div>
      </div>

      {/* Critical Allergy Alert Banner (Refined, serene styling with clear warning) */}
      {healthMetrics.activeAllergies.length > 0 && (
        <div className="bg-white border-l-4 border-l-[#FF6F61] border-t border-r border-b border-[#C9DADA] rounded-2xl p-4 sm:p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#FF6F61]/15 border border-[#FF6F61] flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4 text-[#004D4D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#004D4D]">
                  Documented Allergy: {healthMetrics.activeAllergies[0]}
                </span>
                <span className="w-2 h-2 rounded-full bg-[#FF6F61]"></span>
              </div>
              <p className="text-xs text-[#3E6B6B] mt-0.5">
                Staff alerted: Beta-lactams prohibited. Non-penicillin alternatives (Clindamycin) substituted if antibiotics are required.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('records')}
            className="text-xs font-semibold text-[#008080] hover:text-[#004D4D] underline whitespace-nowrap self-end sm:self-center cursor-pointer"
          >
            Allergy Record →
          </button>
        </div>
      )}

      {/* Unified Proactive Dental Wellness Card (Grounded on Last Visit Date) */}
      <div className="bg-white border-2 border-[#008080]/30 rounded-2xl p-4 sm:p-6 shadow-xs relative overflow-hidden max-w-full">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E6F2F2] text-[#004D4D] border border-[#008080]/40 flex items-center gap-1 shrink-0">
                <HeartPulse className="w-3 h-3 text-[#008080]" />
                <span>Proactive Prevention</span>
              </span>
              <span className="text-xs text-[#3E6B6B] whitespace-nowrap">
                Last cleaning: <strong className="text-[#004D4D]">{wellnessData.lastCleaningDate}</strong> ({wellnessData.daysSinceLastVisit}d ago)
              </span>
              {wellnessData.overallRecallStatus === 'overdue' ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF6F61] text-white shrink-0">
                  Overdue
                </span>
              ) : wellnessData.overallRecallStatus === 'due_now' ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white shrink-0">
                  Due Now
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                  On Track
                </span>
              )}
            </div>

            <h2 className="text-sm sm:text-base lg:text-lg font-extrabold text-[#004D4D] leading-snug break-words">
              Next Dental Check-up & Prophylaxis:{' '}
              <span className="underline decoration-[#008080] decoration-2 whitespace-nowrap">
                {wellnessData.nextProphylaxisTargetDate}
              </span>
              {wellnessData.daysUntilNextProphylaxis > 0 ? (
                <span className="text-xs font-normal text-[#3E6B6B] ml-1.5 inline-block whitespace-nowrap">
                  ({wellnessData.daysUntilNextProphylaxis} days remaining)
                </span>
              ) : (
                <span className="text-xs font-bold text-[#FF6F61] ml-1.5 inline-block whitespace-nowrap">
                  (Recall Due!)
                </span>
              )}
            </h2>

            <p className="text-xs text-[#3E6B6B] leading-relaxed max-w-2xl">
              Routine ultrasonic scaling removes calcified tartar that toothbrushes cannot reach. Regular 6-month cleanings preserve your <strong className="text-[#004D4D]">88/100 dental health score</strong> and protect periodontal attachment.
            </p>

            {/* Cycle progress bar */}
            <div className="pt-1 max-w-xl">
              <div className="w-full bg-[#E6F2F2] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#008080] h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-[#3E6B6B] mt-1 flex-wrap gap-1">
                <span>Last: {wellnessData.lastCleaningDate}</span>
                <span>{Math.round(progressPercent)}% elapsed</span>
                <span>Due: {wellnessData.nextProphylaxisTargetDate}</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 sm:min-w-[210px]">
            <button
              onClick={() => {
                quickBookWellnessCleaning();
                setWellnessBookSuccess(true);
                setTimeout(() => setWellnessBookSuccess(false), 5000);
              }}
              className="bg-[#008080] hover:bg-[#004D4D] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Calendar className="w-4 h-4" />
              <span>Book 6-Mo Cleaning</span>
            </button>

            <button
              onClick={() =>
                openGeminiChatWithMessage(
                  `When is my next dental cleaning due based on my last visit date (${wellnessData.lastCleaningDate}), and why is professional scaling required every 6 months?`
                )
              }
              className="border border-[#008080] hover:bg-[#E6F2F2] text-[#004D4D] text-xs font-semibold py-2 px-3 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 min-h-[40px]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
              <span>Ask AI About This Recall</span>
            </button>
          </div>
        </div>

        {wellnessBookSuccess && (
          <div className="mt-3 p-2.5 bg-[#E6F2F2] rounded-xl border border-[#008080] text-xs font-bold text-[#004D4D] flex items-center gap-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-[#008080]" />
            <span>Preventive cleaning appointment scheduled on clinic calendar!</span>
          </div>
        )}
      </div>

      {/* 4 Clean Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Next Visit */}
        <div
          onClick={() => setActiveTab('booking')}
          className="bg-white rounded-2xl p-4 border border-[#C9DADA] cursor-pointer hover:border-[#008080] hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Next Visit</span>
            <Calendar className="w-4 h-4 text-[#008080]" />
          </div>
          <div className="font-extrabold text-base sm:text-lg text-[#004D4D] tabular-nums">
            {nextApt ? `${nextApt.date.split('-')[1]}/${nextApt.date.split('-')[2]} · ${nextApt.time}` : 'Oct 8, 11:30'}
          </div>
          <div className="text-[11px] text-[#3E6B6B] mt-0.5 truncate">
            {nextApt?.dentistName || 'Dr. Sara Khan'} · Chair #2
          </div>
        </div>

        {/* Metric 2: Pending Balance */}
        <div
          onClick={() => setActiveTab('billing')}
          className="bg-white rounded-2xl p-4 border border-[#C9DADA] cursor-pointer hover:border-[#008080] hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Pending Balance</span>
            <CreditCard className="w-4 h-4 text-[#FF6F61]" />
          </div>
          <div className="font-extrabold text-base sm:text-lg text-[#004D4D] tabular-nums">
            ${pendingBalanceTotal.toFixed(0)}
          </div>
          <div className="text-[11px] text-[#3E6B6B] mt-0.5 truncate">
            Insurance Copay · Statement INV-0912
          </div>
        </div>

        {/* Metric 3: Active Prescriptions */}
        <div
          onClick={() => setActiveTab('prescriptions')}
          className="bg-white rounded-2xl p-4 border border-[#C9DADA] cursor-pointer hover:border-[#008080] hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Prescriptions</span>
            <Pill className="w-4 h-4 text-[#008080]" />
          </div>
          <div className="font-extrabold text-base sm:text-lg text-[#004D4D] tabular-nums">
            {prescriptions.filter(p => p.status === 'active').length} Active
          </div>
          <div className="text-[11px] text-[#3E6B6B] mt-0.5 truncate">
            Amoxicillin & Oral Rinse logged
          </div>
        </div>

        {/* Metric 4: Dental Health Index */}
        <div
          onClick={() => setActiveTab('wellness')}
          className="bg-white rounded-2xl p-4 border border-[#C9DADA] cursor-pointer hover:border-[#008080] hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between text-[#3E6B6B] text-xs mb-1">
            <span>Dental Health</span>
            <Smile className="w-4 h-4 text-[#008080]" />
          </div>
          <div className="font-extrabold text-base sm:text-lg text-[#004D4D] tabular-nums">
            {healthMetrics.dentalHealthScore} <span className="text-xs text-[#3E6B6B] font-normal">/ 100</span>
          </div>
          <div className="text-[11px] text-[#3E6B6B] mt-0.5 truncate">
            {healthMetrics.flossingStreakDays}-day streak · Plaque {healthMetrics.plaqueIndex}
          </div>
        </div>
      </div>

      {/* Main 2-Column Split: Clinical Queue + 1-Click Smart Booking */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* Left Column (2 Cols): Live Queue Status & Dental Health Overview */}
        <div className="lg:col-span-2 space-y-5 sm:space-y-6">
          {/* Live Clinic Visit & Queue Tracker */}
          <div className="bg-white border border-[#C9DADA] rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E6F2F2]">
              <div>
                <h3 className="font-bold text-base text-[#004D4D]">Upcoming Visit & Express Check-In</h3>
                <p className="text-xs text-[#3E6B6B]">
                  Real-time sync with reception desk queue
                </p>
              </div>
              <button
                onClick={() => setShowQrModal(true)}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-[#004D4D] hover:bg-[#E6F2F2] cursor-pointer transition-colors min-h-[38px]"
              >
                <QrCode className="w-4 h-4 text-[#008080]" />
                <span>Touchless QR</span>
              </button>
            </div>

            {nextApt?.status === 'checked_in' ? (
              <div className="p-4 rounded-xl bg-[#E6F2F2] border border-[#008080] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#008080] animate-ping"></span>
                    <span className="font-bold text-[#004D4D] text-sm">
                      Checked In · Waiting Lounge
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#008080] text-white">
                    Queue #{nextApt.queuePosition || 2}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-[#C9DADA]">
                    <div className="text-[#3E6B6B] text-[10px]">Estimated Wait</div>
                    <div className="font-bold text-sm text-[#004D4D]">
                      ~{nextApt.estimatedWaitMinutes || 8} min
                    </div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-[#C9DADA]">
                    <div className="text-[#3E6B6B] text-[10px]">Assigned Doctor</div>
                    <div className="font-bold text-xs text-[#004D4D] truncate">
                      {nextApt.dentistName}
                    </div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-[#C9DADA]">
                    <div className="text-[#3E6B6B] text-[10px]">Chair Station</div>
                    <div className="font-bold text-sm text-[#004D4D]">
                      Chair {nextApt.chairNumber || 2}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#004D4D]">
                  ✨ Dr. Sara is preparing the operatory. Your device will alert you when chair #2 is ready.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F8FAFA] border border-[#C9DADA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#004D4D]">
                      Scheduled: {nextApt?.date || 'Oct 8, 2026'}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#E6F2F2] text-[#004D4D] font-semibold">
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
                      className="flex-1 sm:flex-none text-xs font-bold bg-[#008080] hover:bg-[#004D4D] text-white px-4 py-2.5 rounded-xl cursor-pointer transition-colors min-h-[40px]"
                    >
                      I Have Arrived (Express Check-in)
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('booking')}
                    className="text-xs font-semibold border border-[#C9DADA] hover:border-[#008080] px-3 py-2.5 rounded-xl text-[#004D4D] cursor-pointer min-h-[40px]"
                  >
                    Reschedule
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* FDI Tooth Map Chart Teaser */}
          <div
            onClick={() => setActiveTab('tooth_map')}
            className="p-4 bg-white hover:bg-[#F8FAFA] border border-[#C9DADA] hover:border-[#008080] rounded-2xl cursor-pointer transition-all shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E6F2F2] flex items-center justify-center text-xl shrink-0">
                  🦷
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#004D4D]">Interactive FDI Dental Chart & Odontogram</h4>
                  <p className="text-xs text-[#3E6B6B] mt-0.5">
                    Tooth 46 (RCT Active), Tooth 26 (Composite Restored), Tooth 47 (Sensitivity Watch)
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#008080] shrink-0" />
            </div>
          </div>
        </div>

        {/* Right Column: 1-Click Smart Self-Booking & Care Team Line */}
        <div className="space-y-5 sm:space-y-6">
          <div className="bg-white border border-[#C9DADA] rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E6F2F2]">
              <h3 className="font-bold text-base text-[#004D4D]">1-Click Smart Booking</h3>
              <span className="text-[10px] font-semibold text-[#008080] bg-[#E6F2F2] px-2 py-0.5 rounded">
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
                        : 'bg-white text-[#004D4D] border-[#C9DADA] hover:bg-[#E6F2F2]'
                    }`}
                  >
                    {service}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slots */}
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
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-colors cursor-pointer min-h-[38px] ${
                      !slot.available
                        ? 'opacity-40 line-through bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed'
                        : selectedSlot === slot.time
                        ? 'bg-[#008080] text-white border-[#008080]'
                        : 'bg-white text-[#004D4D] border-[#C9DADA] hover:bg-[#E6F2F2]'
                    }`}
                  >
                    {slot.time} {slot.label ? `(${slot.label})` : 'AM'}
                  </button>
                ))}
              </div>
            </div>

            {/* Lock Countdown Display */}
            <div className="bg-[#F8FAFA] p-2.5 rounded-xl border border-[#C9DADA] mb-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#3E6B6B]">Optimistic Lock:</span>
                <span className="font-mono font-bold text-[#004D4D] tabular-nums">
                  {formatLockTimer(slotLockSecondsRemaining)}
                </span>
              </div>
            </div>

            {/* Action */}
            <button
              onClick={handleQuickBook}
              className="w-full bg-[#008080] hover:bg-[#004D4D] text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer shadow-xs min-h-[44px]"
            >
              Confirm Reservation
            </button>

            {quickBookingSuccess && (
              <div className="mt-3 p-2.5 bg-[#E6F2F2] border border-[#008080] rounded-xl text-xs text-[#004D4D] font-semibold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-[#008080]" />
                <span>Booked! Confirmation SMS and email sent.</span>
              </div>
            )}
          </div>

          {/* Care Team & AI Concierge Card */}
          <div className="bg-white border border-[#C9DADA] rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#004D4D]">Clinical Support Lines</h3>
              <span className="text-[10px] text-[#008080] font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified</span>
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B] leading-relaxed">
              Message Dr. Sara Khan's team or chat with our 24/7 AI Dental Wellness Concierge.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={() => setActiveTab('messaging')}
                className="w-full border border-[#C9DADA] hover:border-[#008080] text-[#004D4D] hover:bg-[#E6F2F2] font-semibold py-2 px-3 rounded-xl text-xs cursor-pointer transition-colors flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#008080]" />
                <span>Doctor Direct Message</span>
              </button>
              <button
                onClick={() => openGeminiChatWithMessage("Hello, can you review my dental records and help me understand what care I need?")}
                className="w-full bg-[#004D4D] hover:bg-[#008080] text-white font-semibold py-2 px-3 rounded-xl text-xs cursor-pointer transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
                <span>Chat with AI Concierge</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Express Check-In QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 border border-[#C9DADA] shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-[#E6F2F2]">
              <h3 className="font-bold text-[#004D4D]">Clinic Touchless Check-in QR</h3>
              <button
                onClick={() => setShowQrModal(false)}
                className="text-xs text-[#3E6B6B] hover:text-[#004D4D] p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="bg-[#F8FAFA] p-4 rounded-xl border border-[#C9DADA] inline-block">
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
              className="w-full bg-[#008080] hover:bg-[#004D4D] text-white py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors"
            >
              Simulate Scan & Arrival Check-in
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

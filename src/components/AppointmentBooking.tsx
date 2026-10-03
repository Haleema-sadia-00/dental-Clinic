import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { Appointment } from '../types';
import {
  Calendar,
  Clock,
  User,
  Shield,
  CheckCircle,
  AlertCircle,
  QrCode,
  Download,
  XCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface ServiceOption {
  id: string;
  name: string;
  category: string;
  duration: number;
  fee: number;
  description: string;
  doctorPreference: string;
}

const SERVICES: ServiceOption[] = [
  {
    id: 'rct',
    name: 'Root Canal Therapy (RCT)',
    category: 'Endodontics',
    duration: 45,
    fee: 350,
    description: 'Debridement, biomechanical shaping, and canal obturation.',
    doctorPreference: 'Dr. Sara Khan',
  },
  {
    id: 'ortho',
    name: 'Orthodontics & Clear Aligners',
    category: 'Orthodontics',
    duration: 30,
    fee: 150,
    description: 'Alignment check, 3D intraoral digital scan, and attachment bonding.',
    doctorPreference: 'Dr. Omar Ali',
  },
  {
    id: 'veneers',
    name: 'Porcelain & Composite Veneers',
    category: 'Cosmetic',
    duration: 45,
    fee: 400,
    description: 'Smile design, shade matching, minimal enamel preparation.',
    doctorPreference: 'Dr. Sara Khan',
  },
  {
    id: 'scaling',
    name: 'Ultrasonic Scaling & Periodontal Polish',
    category: 'Preventive',
    duration: 30,
    fee: 120,
    description: 'Complete supragingival and subgingival calculus removal.',
    doctorPreference: 'Dr. Sara Khan',
  },
  {
    id: 'emergency',
    name: 'Emergency Acute Pain & Trauma',
    category: 'Emergency',
    duration: 15,
    fee: 95,
    description: 'Floating 15-minute slot for acute pulpitis or fractured teeth.',
    doctorPreference: 'Any Available Doctor',
  },
];

const DOCTORS = [
  {
    id: 'doc-sara',
    name: 'Dr. Sara Khan, DDS',
    role: 'Lead Endodontist & Dental Surgeon',
    rating: 4.9,
    patientsCount: 86,
    specialty: 'Endodontics & Restorative',
  },
  {
    id: 'doc-omar',
    name: 'Dr. Omar Ali, BDS, MDS',
    role: 'Orthodontist & Oral Surgeon',
    rating: 4.7,
    patientsCount: 74,
    specialty: 'Orthodontics & Clear Aligners',
  },
];

export const AppointmentBooking: React.FC = () => {
  const {
    appointments,
    activeSlotLock,
    slotLockSecondsRemaining,
    lockSlot,
    releaseSlotLock,
    bookAppointment,
    cancelAppointment,
    checkInAppointment,
  } = usePatient();

  // Wizard state
  const [selectedService, setSelectedService] = useState<ServiceOption>(SERVICES[0]);
  const [selectedDoctor, setSelectedDoctor] = useState(DOCTORS[0]);
  const [selectedDate, setSelectedDate] = useState('2026-10-15');
  const [selectedTime, setSelectedTime] = useState<string | null>('11:30 AM');
  const [isEmergencyChecked, setIsEmergencyChecked] = useState(false);
  const [bookingSuccessModal, setBookingSuccessModal] = useState<Appointment | null>(null);

  // Available slots for selected date
  const timeSlots = [
    { time: '09:30 AM', available: true, isEmergency: false },
    { time: '10:00 AM', available: true, isEmergency: false },
    { time: '11:30 AM', available: true, isEmergency: false },
    { time: '02:00 PM', available: true, isEmergency: true, label: 'Floating Emergency' },
    { time: '03:15 PM', available: false, isEmergency: false, label: 'Taken (Locked)' },
    { time: '04:30 PM', available: true, isEmergency: false },
  ];

  const handleSlotSelect = (time: string) => {
    setSelectedTime(time);
    lockSlot(
      `slot-${selectedDate}-${time.replace(' ', '')}`,
      selectedService.name,
      selectedDate,
      time,
      selectedDoctor.id
    );
  };

  const handleConfirmBooking = () => {
    if (!selectedTime) return;

    const newApt = bookAppointment(
      selectedService.name,
      selectedDate,
      selectedTime,
      selectedDoctor.name.split(',')[0],
      selectedDoctor.role,
      selectedService.fee
    );

    setBookingSuccessModal(newApt);
  };

  const formatCountdown = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const downloadCalendarFile = (apt: Appointment) => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//DentCare Dental Clinic//Patient Portal//EN
BEGIN:VEVENT
UID:${apt.id}@dentcare.clinic
DTSTAMP:20261003T120000Z
DTSTART:20261015T113000Z
DTEND:20261015T121500Z
SUMMARY:${apt.service} - DentCare
DESCRIPTION:Appointment with ${apt.dentistName} at DentCare Operatory Chair 2.
LOCATION:428 Medical Center Dr, Suite 300
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `DentCare_${apt.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6F2F2]">
          <div>
            <h2 className="font-extrabold text-lg text-[#004D4D]">
              Dynamic Appointment Scheduling
            </h2>
            <p className="text-xs text-[#3E6B6B] mt-0.5">
              Featuring 5-Minute Optimistic Locking to eliminate double-booking conflicts across all devices.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1 bg-[#E6F2F2] text-[#004D4D] font-bold px-2.5 py-1 rounded-md">
              <Shield className="w-3.5 h-3.5 text-[#008080]" />
              <span>Direct Schedule Sync</span>
            </span>
          </div>
        </div>

        {/* 3-Step Wizard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-5">
          {/* Step 1: Service & Procedure */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#004D4D] uppercase tracking-wider">
              <span className="w-5 h-5 rounded-full bg-[#008080] text-white flex items-center justify-center text-[10px]">
                1
              </span>
              <span>Select Dental Service</span>
            </div>

            <div className="space-y-2">
              {SERVICES.map(srv => (
                <div
                  key={srv.id}
                  onClick={() => {
                    setSelectedService(srv);
                    if (srv.id === 'emergency') {
                      setIsEmergencyChecked(true);
                      setSelectedTime('02:00 PM');
                    }
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedService.id === srv.id
                      ? 'bg-[#E6F2F2] border-[#008080] shadow-xs'
                      : 'bg-[#F8FAFA] hover:bg-white border-[#C9DADA]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-xs text-[#004D4D]">{srv.name}</div>
                      <p className="text-[11px] text-[#3E6B6B] mt-0.5 leading-snug">
                        {srv.description}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-xs text-[#004D4D]">
                        ${srv.fee}
                      </div>
                      <div className="text-[10px] text-[#3E6B6B]">{srv.duration} min</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Doctor & Date */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#004D4D] uppercase tracking-wider">
              <span className="w-5 h-5 rounded-full bg-[#008080] text-white flex items-center justify-center text-[10px]">
                2
              </span>
              <span>Choose Dental Provider & Date</span>
            </div>

            {/* Doctors */}
            <div className="space-y-2">
              {DOCTORS.map(doc => (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDoctor(doc)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedDoctor.id === doc.id
                      ? 'bg-[#E6F2F2] border-[#008080] shadow-xs'
                      : 'bg-[#F8FAFA] hover:bg-white border-[#C9DADA]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#008080] text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {doc.name.includes('Sara') ? 'SK' : 'OA'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-[#004D4D] truncate">{doc.name}</div>
                      <div className="text-[11px] text-[#3E6B6B] truncate">{doc.specialty}</div>
                    </div>
                    <div className="text-right text-[11px]">
                      <div className="font-bold text-[#004D4D]">★ {doc.rating}</div>
                      <div className="text-[10px] text-[#3E6B6B]">{doc.patientsCount} patients</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Date Picker */}
            <div>
              <label className="block text-xs font-semibold text-[#004D4D] mb-1.5">
                Preferred Date:
              </label>
              <input
                type="date"
                min="2026-10-04"
                max="2026-11-30"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full text-xs font-medium p-2.5 bg-[#F8FAFA] border border-[#C9DADA] rounded-lg focus:outline-none focus:border-[#008080] text-[#004D4D]"
              />
            </div>
          </div>

          {/* Step 3: Available Slots with Optimistic Lock */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#004D4D] uppercase tracking-wider">
              <span className="w-5 h-5 rounded-full bg-[#008080] text-white flex items-center justify-center text-[10px]">
                3
              </span>
              <span>Time Slot & Optimistic Lock</span>
            </div>

            {/* Slot Grid */}
            <div className="grid grid-cols-2 gap-2">
              {timeSlots.map(slot => (
                <button
                  key={slot.time}
                  disabled={!slot.available}
                  onClick={() => handleSlotSelect(slot.time)}
                  className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer text-xs font-semibold ${
                    !slot.available
                      ? 'opacity-40 line-through bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed'
                      : slot.isEmergency
                      ? selectedTime === slot.time
                        ? 'bg-white border-2 border-[#FF6F61] text-[#004D4D] shadow-xs'
                        : 'bg-white border border-[#FF6F61] text-[#004D4D] hover:bg-red-50'
                      : selectedTime === slot.time
                      ? 'bg-[#008080] text-white border-[#008080] shadow-xs'
                      : 'bg-[#F8FAFA] text-[#004D4D] border-[#C9DADA] hover:bg-[#E6F2F2]'
                  }`}
                >
                  <div>{slot.time}</div>
                  {slot.label && (
                    <div className="text-[10px] mt-0.5 opacity-80">
                      {slot.label}
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Active Lock Countdown Box */}
            {activeSlotLock && (
              <div className="bg-[#E6F2F2] border border-[#008080] rounded-xl p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#004D4D]">🔒 Optimistic Lock Active</span>
                  <span className="font-mono font-bold text-[#004D4D] text-sm tabular-nums">
                    {formatCountdown(slotLockSecondsRemaining)}
                  </span>
                </div>
                <p className="text-[11px] text-[#3E6B6B]">
                  This slot is temporarily locked for you on the clinic central server. Complete confirmation before expiry.
                </p>
              </div>
            )}

            {/* Confirm CTA */}
            <button
              onClick={handleConfirmBooking}
              disabled={!selectedTime}
              className="w-full bg-[#008080] hover:bg-[#004D4D] disabled:opacity-40 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-2"
            >
              <span>Confirm & Lock Appointment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Existing Appointments & History */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
          <div>
            <h3 className="font-bold text-base text-[#004D4D]">Scheduled & Historic Appointments</h3>
            <p className="text-xs text-[#3E6B6B]">
              Integrated with DentCare reception queue and electronic health records
            </p>
          </div>
          <span className="text-xs text-[#3E6B6B]">
            {appointments.length} total records
          </span>
        </div>

        <div className="divide-y divide-[#E6F2F2]">
          {appointments.map(apt => (
            <div
              key={apt.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#004D4D]">{apt.service}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      apt.status === 'confirmed'
                        ? 'bg-[#E6F2F2] text-[#004D4D] border border-[#008080]'
                        : apt.status === 'checked_in'
                        ? 'bg-[#008080] text-white'
                        : apt.status === 'completed'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-white border border-[#FF6F61] text-[#004D4D]'
                    }`}
                  >
                    {apt.status === 'checked_in'
                      ? `Checked In (#${apt.queuePosition} in queue)`
                      : apt.status.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[#3E6B6B]">
                  <span>📅 {apt.date} at {apt.time}</span>
                  <span>·</span>
                  <span>👨‍⚕️ {apt.dentistName} ({apt.dentistRole})</span>
                  <span>·</span>
                  <span>Chair {apt.chairNumber || 2}</span>
                </div>

                {apt.notes && (
                  <p className="text-[11px] text-[#0F2A2A] italic">
                    "{apt.notes}"
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                  <>
                    {apt.status !== 'checked_in' && (
                      <button
                        onClick={() => checkInAppointment(apt.id)}
                        className="bg-[#008080] hover:bg-[#004D4D] text-white font-semibold px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                      >
                        Express Check-in
                      </button>
                    )}
                    <button
                      onClick={() => downloadCalendarFile(apt)}
                      className="border border-[#C9DADA] hover:border-[#008080] text-[#004D4D] font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1"
                      title="Add to Google / Apple Calendar"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>.ICS</span>
                    </button>
                    <button
                      onClick={() => cancelAppointment(apt.id)}
                      className="border border-[#FF6F61] text-[#004D4D] hover:bg-red-50 font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                  </>
                )}

                {apt.status === 'completed' && (
                  <span className="text-[11px] font-semibold text-[#008080] flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Completed & Invoiced</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Booking Confirmation Dialog */}
      {bookingSuccessModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-[#008080] overflow-hidden shadow-2xl">
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#E6F2F2]" />
                <h3 className="font-bold text-base">Booking Confirmed!</h3>
              </div>
              <button
                onClick={() => setBookingSuccessModal(null)}
                className="text-white hover:text-[#E6F2F2]"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="bg-[#E6F2F2] p-4 rounded-xl border border-[#008080] space-y-2">
                <div className="font-extrabold text-[#004D4D] text-sm">
                  {bookingSuccessModal.service}
                </div>
                <div className="text-[#004D4D] space-y-1">
                  <div>Date: <span className="font-bold">{bookingSuccessModal.date}</span></div>
                  <div>Time: <span className="font-bold">{bookingSuccessModal.time}</span></div>
                  <div>Doctor: <span className="font-bold">{bookingSuccessModal.dentistName}</span></div>
                  <div>Location: <span className="font-bold">DentCare Operatory Chair 2</span></div>
                </div>
              </div>

              {/* Automated SMS Preview */}
              <div className="p-3 bg-[#F8FAFA] rounded-lg border border-[#C9DADA] space-y-1">
                <div className="font-bold text-[#004D4D] text-[11px]">
                  📱 Automated SMS & WhatsApp Confirmation Dispatched:
                </div>
                <p className="text-[11px] text-[#3E6B6B] italic font-mono bg-white p-2 rounded border border-[#E6F2F2]">
                  "DentCare: Hi Ali, your appointment for {bookingSuccessModal.service} is confirmed for {bookingSuccessModal.date} at {bookingSuccessModal.time}. We will send a reminder 24h & 2h before."
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    downloadCalendarFile(bookingSuccessModal);
                    setBookingSuccessModal(null);
                  }}
                  className="flex-1 bg-[#008080] hover:bg-[#004D4D] text-white py-2.5 rounded-lg font-bold cursor-pointer"
                >
                  Download .ICS Calendar Event
                </button>
                <button
                  onClick={() => setBookingSuccessModal(null)}
                  className="px-4 py-2.5 border border-[#C9DADA] rounded-lg text-[#004D4D] font-medium"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

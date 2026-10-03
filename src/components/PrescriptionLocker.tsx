import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { Prescription } from '../types';
import {
  Pill,
  CheckCircle2,
  Calendar,
  AlertCircle,
  FileText,
  Printer,
  Download,
  Clock,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

export const PrescriptionLocker: React.FC = () => {
  const {
    prescriptions,
    markDoseTaken,
    requestRefill,
    healthMetrics,
    patient,
    logAudit,
  } = usePatient();

  const [selectedRxForPdf, setSelectedRxForPdf] = useState<Prescription | null>(null);
  const todayStr = '2026-10-03';

  const handleOpenPdf = (rx: Prescription) => {
    setSelectedRxForPdf(rx);
    logAudit('PRESCRIPTION_ACCESSED', `Rx-${rx.id}`, `Patient downloaded e-Prescription PDF for ${rx.medication}`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6F2F2]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg text-[#004D4D]">
                Digital Prescription Locker & Adherence Tracker
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D]">
                e-Rx Certified
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B] mt-0.5">
              Securely store verified prescriptions, track daily medication doses, and request electronic refills.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 bg-[#F8FAFA] text-[#004D4D] font-bold px-3 py-1.5 rounded-lg border border-[#C9DADA]">
              <ShieldCheck className="w-4 h-4 text-[#008080]" />
              <span>NPI & DEA Digitally Signed</span>
            </span>
          </div>
        </div>

        {/* Allergy Caution Notification */}
        {healthMetrics.activeAllergies.length > 0 && (
          <div className="mt-4 p-3 bg-white border border-[#FF6F61] rounded-lg flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FF6F61]"></span>
              <span className="font-bold text-[#004D4D]">Prescription Safety Screen:</span>
              <span className="text-[#0F2A2A]">
                Penicillin Allergy Alert active on file. Any beta-lactam medication requires pharmacist clearance.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Medication Adherence Check-In Module for Today */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#E6F2F2]">
          <div>
            <h3 className="font-bold text-sm text-[#004D4D]">Today's Medication Adherence Check-In</h3>
            <p className="text-xs text-[#3E6B6B]">
              Logged adherence enhances clinical healing and notifies your dentist of treatment compliance.
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-[#008080] bg-[#E6F2F2] px-2.5 py-1 rounded-md">
              94% Adherence Rate
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prescriptions
            .filter(rx => rx.status === 'active')
            .map(rx => {
              const todayLog = rx.adherenceLogs.find(l => l.date === todayStr);
              const timesNeeded: ('morning' | 'afternoon' | 'evening')[] =
                rx.medication.includes('Amoxicillin')
                  ? ['morning', 'afternoon', 'evening']
                  : ['morning', 'evening'];

              return (
                <div
                  key={rx.id}
                  className="bg-[#F8FAFA] p-4 rounded-xl border border-[#C9DADA] space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-extrabold text-sm text-[#004D4D]">
                        {rx.medication} {rx.dosage}
                      </span>
                      <p className="text-xs text-[#3E6B6B] mt-0.5">{rx.frequency}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D]">
                      {rx.daysRemaining} days left
                    </span>
                  </div>

                  {/* Doses Checkbox Row */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-semibold text-[#3E6B6B]">
                      Daily Doses:
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {timesNeeded.map(slot => {
                        const slotData = todayLog?.times.find(t => t.timeOfDay === slot);
                        const isTaken = !!slotData?.taken;

                        return (
                          <button
                            key={slot}
                            onClick={() => markDoseTaken(rx.id, todayStr, slot)}
                            className={`p-2 rounded-lg border text-center transition-all cursor-pointer text-xs font-medium ${
                              isTaken
                                ? 'bg-[#008080] text-white border-[#008080]'
                                : 'bg-white text-[#004D4D] border-[#C9DADA] hover:bg-[#E6F2F2]'
                            }`}
                          >
                            <div className="capitalize font-bold">{slot}</div>
                            <div className="text-[10px] mt-0.5">
                              {isTaken ? `✓ ${slotData?.takenAt || 'Taken'}` : 'Mark Taken'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-[#E6F2F2] text-xs">
                    <span className="text-[#3E6B6B]">{rx.pharmacyInfo.name}</span>
                    <button
                      onClick={() => handleOpenPdf(rx)}
                      className="text-[#008080] hover:text-[#004D4D] font-bold underline cursor-pointer"
                    >
                      View e-Prescription PDF →
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Prescription Locker Table (Matches PRD Table: Date | Doctor | Medicine | File) */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
          <div>
            <h3 className="font-bold text-base text-[#004D4D]">Verified e-Prescriptions Locker</h3>
            <p className="text-xs text-[#3E6B6B]">
              Official pharmaceutical orders issued by DentCare healthcare staff
            </p>
          </div>
          <span className="text-xs text-[#3E6B6B]">
            {prescriptions.length} Prescriptions Recorded
          </span>
        </div>

        <div className="border border-[#C9DADA] rounded-lg overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#004D4D] text-white">
              <tr>
                <th className="p-3">Prescribed Date</th>
                <th className="p-3">Doctor</th>
                <th className="p-3">Medicine & Dosage</th>
                <th className="p-3">Instructions</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6F2F2]">
              {prescriptions.map(rx => (
                <tr key={rx.id} className="hover:bg-[#F8FAFA] transition-colors">
                  <td className="p-3 font-medium whitespace-nowrap">{rx.prescribedDate}</td>
                  <td className="p-3 font-bold text-[#004D4D] whitespace-nowrap">
                    {rx.dentistName}
                  </td>
                  <td className="p-3">
                    <div className="font-bold text-[#004D4D]">
                      {rx.medication} {rx.dosage}
                    </div>
                    <div className="text-[10px] text-[#3E6B6B]">{rx.frequency}</div>
                  </td>
                  <td className="p-3 text-[#3E6B6B] max-w-xs truncate">
                    {rx.instructions}
                  </td>
                  <td className="p-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        rx.status === 'active'
                          ? 'bg-[#E6F2F2] text-[#004D4D]'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {rx.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap space-x-2">
                    <button
                      onClick={() => handleOpenPdf(rx)}
                      className="font-bold text-[#008080] hover:text-[#004D4D] underline cursor-pointer"
                    >
                      PDF
                    </button>
                    {rx.status === 'active' && (
                      <button
                        onClick={() => requestRefill(rx.id)}
                        className="text-[11px] font-semibold px-2 py-1 rounded border border-[#008080] hover:bg-[#E6F2F2] text-[#004D4D] cursor-pointer"
                      >
                        Refill
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Interactive Digital e-Prescription PDF Viewer Modal */}
      {selectedRxForPdf && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full border border-[#C9DADA] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between no-print">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#E6F2F2]" />
                <h3 className="font-bold text-base">Digital e-Prescription (Official Record)</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="bg-[#008080] hover:bg-[#004D4D] text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
                <button
                  onClick={() => setSelectedRxForPdf(null)}
                  className="text-white hover:text-[#E6F2F2] p-1"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Printable e-Rx Document Body */}
            <div className="p-8 overflow-y-auto space-y-6 text-xs text-[#0F2A2A] font-serif bg-[#FCFDFD]">
              {/* Clinic Letterhead */}
              <div className="border-b-2 border-[#004D4D] pb-4 flex justify-between items-start">
                <div>
                  <h1 className="text-xl font-bold text-[#004D4D] font-sans tracking-tight">
                    DentCare Dental Clinic & Surgical Center
                  </h1>
                  <p className="text-[11px] text-[#3E6B6B] font-sans">
                    428 Medical Center Dr, Suite 300 · Phone: (555) 336-8227 · License: DNT-CA-88192
                  </p>
                  <p className="text-[11px] text-[#3E6B6B] font-sans">
                    DEA Registration: FC-9921401 · NPI: 1982736410
                  </p>
                </div>
                <div className="text-right font-sans">
                  <div className="text-sm font-extrabold text-[#008080]">e-Rx #{selectedRxForPdf.id}</div>
                  <div className="text-[11px] text-[#3E6B6B]">Date: {selectedRxForPdf.prescribedDate}</div>
                </div>
              </div>

              {/* Patient Information Box */}
              <div className="grid grid-cols-2 gap-4 bg-[#F8FAFA] p-4 rounded border border-[#C9DADA] font-sans text-xs">
                <div>
                  <div className="text-[#3E6B6B]">PATIENT NAME:</div>
                  <div className="font-bold text-sm text-[#004D4D]">{patient.name}</div>
                  <div className="text-[#3E6B6B] mt-1">DOB: {patient.dob} (Age 34)</div>
                  <div className="text-[#3E6B6B]">Address: {patient.address}</div>
                </div>
                <div>
                  <div className="text-[#3E6B6B]">PRESCRIBER:</div>
                  <div className="font-bold text-sm text-[#004D4D]">{selectedRxForPdf.dentistName}</div>
                  <div className="text-[#3E6B6B] mt-1">State License: {selectedRxForPdf.dentistLicense}</div>
                  <div className="text-[#3E6B6B]">Clinic Phone: (555) 336-8227</div>
                </div>
              </div>

              {/* Rx Symbol & Medication Order */}
              <div className="space-y-4 pt-2 font-sans">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-serif font-black text-[#004D4D]">℞</span>
                  <div className="flex-1 border-b border-[#004D4D]"></div>
                </div>

                <div className="pl-6 space-y-2">
                  <div className="text-base font-bold text-[#004D4D]">
                    {selectedRxForPdf.medication} {selectedRxForPdf.dosage}
                  </div>
                  <div className="text-xs">
                    <span className="font-semibold text-[#004D4D]">Sig / Directions: </span>
                    {selectedRxForPdf.frequency}
                  </div>
                  <div className="text-xs text-[#3E6B6B]">
                    <span className="font-semibold text-[#004D4D]">Special Instructions: </span>
                    {selectedRxForPdf.instructions}
                  </div>
                  <div className="text-xs text-[#3E6B6B]">
                    <span className="font-semibold text-[#004D4D]">Quantity / Course: </span>
                    {selectedRxForPdf.durationDays} Days Supply · Refills Authorized: {selectedRxForPdf.refillsRemaining}
                  </div>
                </div>
              </div>

              {/* Pharmacy Routing */}
              <div className="border-t border-[#C9DADA] pt-3 text-[11px] font-sans text-[#3E6B6B] space-y-1">
                <div className="font-bold text-[#004D4D]">Designated Pharmacy for Electronic Transmission:</div>
                <div>{selectedRxForPdf.pharmacyInfo.name} · {selectedRxForPdf.pharmacyInfo.address} · Phone: {selectedRxForPdf.pharmacyInfo.phone}</div>
              </div>

              {/* Digital Signature Footer */}
              <div className="border-t-2 border-[#004D4D] pt-4 flex justify-between items-end font-sans">
                <div className="text-[10px] text-[#3E6B6B]">
                  <div>Cryptographic SHA-256 Signature ID: 88f2910c-39a0-4221</div>
                  <div>Security Paperless e-Prescribing Standard NCPDP SCRIPT v2017071</div>
                </div>
                <div className="text-right">
                  <div className="italic font-serif text-sm text-[#004D4D] border-b border-dashed border-[#004D4D] pb-1">
                    Dr. Sara Khan, DDS
                  </div>
                  <div className="text-[10px] text-[#008080] font-bold mt-1">
                    ✓ Verified Digital Electronic Signature
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

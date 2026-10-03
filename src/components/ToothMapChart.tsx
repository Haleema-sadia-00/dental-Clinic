import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { ToothCondition, ToothRecord } from '../types';
import {
  FileText,
  AlertCircle,
  CheckCircle2,
  Calendar,
  User,
  Activity,
  Layers,
  Sparkles,
} from 'lucide-react';

export const ToothMapChart: React.FC = () => {
  const {
    teethRecords,
    selectedTooth,
    setSelectedTooth,
    updateToothCondition,
    logAudit,
    addNotification,
  } = usePatient();

  const [symptomInput, setSymptomInput] = useState('');
  const [showXrayModal, setShowXrayModal] = useState(false);

  // Upper arch: 18..11 and 21..28
  const upperRight = teethRecords.filter(t => t.id >= 11 && t.id <= 18).sort((a, b) => b.id - a.id);
  const upperLeft = teethRecords.filter(t => t.id >= 21 && t.id <= 28).sort((a, b) => a.id - b.id);

  // Lower arch: 48..41 and 31..38
  const lowerRight = teethRecords.filter(t => t.id >= 41 && t.id <= 48).sort((a, b) => b.id - a.id);
  const lowerLeft = teethRecords.filter(t => t.id >= 31 && t.id <= 38).sort((a, b) => a.id - b.id);

  const getConditionStyle = (condition: ToothCondition, isSelected: boolean) => {
    let base = 'transition-all cursor-pointer font-bold text-xs rounded-t-lg rounded-b-xl flex flex-col items-center justify-center p-1 ';

    if (isSelected) {
      base += 'ring-2 ring-offset-2 ring-[#008080] scale-105 z-10 ';
    }

    switch (condition) {
      case 'healthy':
        return base + 'bg-[#F8FAFA] hover:bg-[#E6F2F2] border border-[#008080] text-[#004D4D]';
      case 'filling':
        return base + 'bg-[#E6F2F2] hover:bg-[#d8ecec] border-2 border-[#008080] text-[#004D4D]';
      case 'rct':
        return base + 'bg-[#004D4D] hover:bg-[#003838] border-2 border-[#004D4D] text-white';
      case 'alert':
        // Rule: Never white text on coral; coral as border/dot with deep teal text
        return base + 'bg-white hover:bg-red-50 border-2 border-[#FF6F61] text-[#004D4D] shadow-xs';
      default:
        return base + 'bg-white border text-gray-700';
    }
  };

  const handleToothClick = (tooth: ToothRecord) => {
    setSelectedTooth(tooth);
    logAudit('VIEW_RECORD', `Tooth-${tooth.id}`, `Patient inspected clinical chart for Tooth ${tooth.id}`);
  };

  const handleConditionCycle = (tooth: ToothRecord) => {
    const cycleMap: Record<ToothCondition, ToothCondition> = {
      healthy: 'filling',
      filling: 'rct',
      rct: 'alert',
      alert: 'healthy',
    };
    const nextCond = cycleMap[tooth.condition];
    updateToothCondition(tooth.id, nextCond);
  };

  const handleReportSymptom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTooth || !symptomInput.trim()) return;

    updateToothCondition(selectedTooth.id, 'alert', `Patient Reported: ${symptomInput}`);
    addNotification(
      `Symptom Logged on Tooth ${selectedTooth.id}`,
      `Clinical watch flagged for Dr. Sara Khan: "${symptomInput}".`,
      'clinical_alert',
      'high'
    );
    setSymptomInput('');
  };

  return (
    <div className="space-y-6">
      {/* Chart Header */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6F2F2]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg text-[#004D4D]">
                Interactive Tooth Map Chart (FDI Two-Digit Standard)
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D]">
                2D Clinical Model
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B] mt-0.5">
              Click any tooth to view diagnosis, restorative history, and radiographic records.
            </p>
          </div>

          {/* FDI Notation Legend */}
          <div className="flex items-center gap-3 text-xs flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded border border-[#008080] bg-[#F8FAFA]"></span>
              <span className="text-[#004D4D]">Healthy</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded border-2 border-[#008080] bg-[#E6F2F2]"></span>
              <span className="text-[#004D4D]">Filling</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#004D4D]"></span>
              <span className="text-[#004D4D]">RCT (Root Canal)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded border-2 border-[#FF6F61] bg-white"></span>
              <span className="text-[#004D4D]">Alert / Watch</span>
            </div>
          </div>
        </div>

        {/* The FDI 32-Teeth Arch Visualization */}
        <div className="py-6 px-2 overflow-x-auto">
          <div className="min-w-[620px] max-w-4xl mx-auto space-y-6">
            {/* Upper Jaw (Maxilla) */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold text-[#3E6B6B] uppercase tracking-wider mb-2 px-2">
                <span>Upper Right (Q1)</span>
                <span className="text-xs text-[#004D4D] font-extrabold">MAXILLARY ARCH (UPPER JAW)</span>
                <span>Upper Left (Q2)</span>
              </div>
              <div className="grid grid-cols-16 gap-1 bg-[#F8FAFA] p-3 rounded-xl border border-[#C9DADA]">
                {/* 18 to 11 */}
                {upperRight.map(tooth => (
                  <button
                    key={tooth.id}
                    onClick={() => handleToothClick(tooth)}
                    className={`${getConditionStyle(tooth.condition, selectedTooth?.id === tooth.id)} h-16`}
                    title={`${tooth.name} (Tooth ${tooth.id})`}
                  >
                    <span className="text-[10px] text-gray-500 font-normal">#</span>
                    <span>{tooth.id}</span>
                    <span className="text-[8px] mt-1 opacity-70">
                      {tooth.condition === 'healthy' ? 'OK' : tooth.condition.toUpperCase()}
                    </span>
                  </button>
                ))}

                {/* 21 to 28 */}
                {upperLeft.map(tooth => (
                  <button
                    key={tooth.id}
                    onClick={() => handleToothClick(tooth)}
                    className={`${getConditionStyle(tooth.condition, selectedTooth?.id === tooth.id)} h-16`}
                    title={`${tooth.name} (Tooth ${tooth.id})`}
                  >
                    <span className="text-[10px] text-gray-500 font-normal">#</span>
                    <span>{tooth.id}</span>
                    <span className="text-[8px] mt-1 opacity-70">
                      {tooth.condition === 'healthy' ? 'OK' : tooth.condition.toUpperCase()}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Midline Divider */}
            <div className="relative flex items-center justify-center">
              <div className="border-t border-dashed border-[#C9DADA] w-full"></div>
              <span className="absolute bg-white px-3 text-[10px] font-bold text-[#3E6B6B] border border-[#C9DADA] rounded-full">
                OCCLUSAL PLANE / BITE LINE
              </span>
            </div>

            {/* Lower Jaw (Mandible) */}
            <div>
              <div className="grid grid-cols-16 gap-1 bg-[#F8FAFA] p-3 rounded-xl border border-[#C9DADA]">
                {/* 48 to 41 */}
                {lowerRight.map(tooth => (
                  <button
                    key={tooth.id}
                    onClick={() => handleToothClick(tooth)}
                    className={`${getConditionStyle(tooth.condition, selectedTooth?.id === tooth.id)} h-16`}
                    title={`${tooth.name} (Tooth ${tooth.id})`}
                  >
                    <span className="text-[10px] text-gray-500 font-normal">#</span>
                    <span>{tooth.id}</span>
                    <span className="text-[8px] mt-1 opacity-70">
                      {tooth.condition === 'healthy' ? 'OK' : tooth.condition.toUpperCase()}
                    </span>
                  </button>
                ))}

                {/* 31 to 38 */}
                {lowerLeft.map(tooth => (
                  <button
                    key={tooth.id}
                    onClick={() => handleToothClick(tooth)}
                    className={`${getConditionStyle(tooth.condition, selectedTooth?.id === tooth.id)} h-16`}
                    title={`${tooth.name} (Tooth ${tooth.id})`}
                  >
                    <span className="text-[10px] text-gray-500 font-normal">#</span>
                    <span>{tooth.id}</span>
                    <span className="text-[8px] mt-1 opacity-70">
                      {tooth.condition === 'healthy' ? 'OK' : tooth.condition.toUpperCase()}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold text-[#3E6B6B] uppercase tracking-wider mt-2 px-2">
                <span>Lower Right (Q4)</span>
                <span className="text-xs text-[#004D4D] font-extrabold">MANDIBULAR ARCH (LOWER JAW)</span>
                <span>Lower Left (Q3)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Click Instruction */}
        <div className="text-center text-xs text-[#3E6B6B] pt-2 border-t border-[#E6F2F2]">
          💡 Click a tooth above to view details or click condition cycle: Healthy → Filling → RCT → Alert
        </div>
      </div>

      {/* Selected Tooth Deep Inspection & Clinical History Log */}
      {selectedTooth && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1 & 2: Diagnostic & Treatment Log */}
          <div className="lg:col-span-2 bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-xl text-[#004D4D]">
                    Tooth #{selectedTooth.id}
                  </span>
                  <span className="text-xs font-semibold text-[#3E6B6B]">
                    ({selectedTooth.name})
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded ${
                      selectedTooth.condition === 'rct'
                        ? 'bg-[#004D4D] text-white'
                        : selectedTooth.condition === 'alert'
                        ? 'bg-white border border-[#FF6F61] text-[#004D4D]'
                        : selectedTooth.condition === 'filling'
                        ? 'bg-[#008080] text-white'
                        : 'bg-[#E6F2F2] text-[#004D4D]'
                    }`}
                  >
                    Status: {selectedTooth.condition.toUpperCase()}
                  </span>
                  {selectedTooth.surface && (
                    <span className="text-xs text-[#3E6B6B]">
                      Surface: {selectedTooth.surface}
                    </span>
                  )}
                </div>
              </div>

              {/* Cycle Status Button */}
              <button
                onClick={() => handleConditionCycle(selectedTooth)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#008080] text-[#004D4D] hover:bg-[#E6F2F2] cursor-pointer"
                title="Simulate doctor update or clinical change"
              >
                Cycle Condition State ↻
              </button>
            </div>

            {/* Treatment Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-[#F8FAFA] rounded-lg border border-[#C9DADA] space-y-1.5">
                <div className="text-[#3E6B6B] font-semibold">Latest Clinical Procedure</div>
                <div className="font-bold text-[#004D4D] text-sm">
                  {selectedTooth.treatmentName || 'No restorative procedures performed'}
                </div>
                <div className="text-[#3E6B6B]">
                  Date: {selectedTooth.lastTreatmentDate || 'N/A (Healthy Baseline)'}
                </div>
                <div className="text-[#3E6B6B]">
                  Provider: {selectedTooth.dentistName || 'Dr. Sara Khan, DDS'}
                </div>
              </div>

              <div className="p-3 bg-[#F8FAFA] rounded-lg border border-[#C9DADA] space-y-1.5">
                <div className="text-[#3E6B6B] font-semibold">Clinical Examination Notes</div>
                <p className="text-[#0F2A2A] leading-relaxed">
                  {selectedTooth.notes || 'Structure sound, no caries or periodontal degradation detected.'}
                </p>
                {selectedTooth.xrayAvailable && (
                  <button
                    onClick={() => setShowXrayModal(true)}
                    className="mt-2 text-xs font-bold text-[#008080] hover:text-[#004D4D] underline cursor-pointer flex items-center gap-1"
                  >
                    <span>View Digital X-Ray Radiograph</span>
                    <span>→</span>
                  </button>
                )}
              </div>
            </div>

            {/* Historic Procedure Log Table (Matches PRD Table: Date | Tooth | Treatment | Notes) */}
            <div>
              <h4 className="text-xs font-bold text-[#004D4D] uppercase tracking-wider mb-2">
                Procedure History for Tooth #{selectedTooth.id}
              </h4>
              <div className="border border-[#C9DADA] rounded-lg overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#004D4D] text-white">
                    <tr>
                      <th className="p-2.5">Date</th>
                      <th className="p-2.5">Tooth</th>
                      <th className="p-2.5">Treatment</th>
                      <th className="p-2.5">Notes</th>
                      <th className="p-2.5 text-right">Provider</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6F2F2]">
                    {selectedTooth.id === 16 && (
                      <tr className="hover:bg-[#F8FAFA]">
                        <td className="p-2.5 font-medium">12 Sep 2026</td>
                        <td className="p-2.5 font-bold text-[#004D4D]">16</td>
                        <td className="p-2.5">Ultrasonic Scaling</td>
                        <td className="p-2.5 text-[#3E6B6B]">Routine prophylactic cleaning</td>
                        <td className="p-2.5 text-right">Dr. Sara</td>
                      </tr>
                    )}
                    {selectedTooth.id === 26 && (
                      <tr className="hover:bg-[#F8FAFA]">
                        <td className="p-2.5 font-medium">28 Aug 2026</td>
                        <td className="p-2.5 font-bold text-[#004D4D]">26</td>
                        <td className="p-2.5">Composite Filling</td>
                        <td className="p-2.5 text-[#3E6B6B]">Class II MOD composite resin</td>
                        <td className="p-2.5 text-right">Dr. Omar</td>
                      </tr>
                    )}
                    {selectedTooth.id === 46 && (
                      <tr className="hover:bg-[#F8FAFA]">
                        <td className="p-2.5 font-medium">03 Jul 2026</td>
                        <td className="p-2.5 font-bold text-[#004D4D]">46</td>
                        <td className="p-2.5">RCT Start (Stage 1)</td>
                        <td className="p-2.5 text-[#3E6B6B]">Pain on bite; chemo-mechanical debridement</td>
                        <td className="p-2.5 text-right">Dr. Sara</td>
                      </tr>
                    )}
                    {selectedTooth.id !== 16 && selectedTooth.id !== 26 && selectedTooth.id !== 46 && (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-[#3E6B6B]">
                          No restorative interventions recorded. Routine healthy status documented in 2026 checkup.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Column 3: Patient Symptom Reporting & Self-Check */}
          <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-sm text-[#004D4D]">Report Symptom on #{selectedTooth.id}</h3>
              <p className="text-xs text-[#3E6B6B]">
                Notify Dr. Sara Khan prior to your visit if this tooth hurts or feels loose.
              </p>
            </div>

            <form onSubmit={handleReportSymptom} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#004D4D] mb-1">
                  Describe sensation / pain:
                </label>
                <textarea
                  rows={3}
                  value={symptomInput}
                  onChange={e => setSymptomInput(e.target.value)}
                  placeholder="e.g., Sharp sensitivity to iced water, food packing in interproximal space..."
                  className="w-full text-xs p-2.5 border border-[#C9DADA] rounded-lg focus:outline-none focus:border-[#008080] bg-[#F8FAFA]"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSymptomInput('Cold / Hot sensitivity when drinking liquids')}
                  className="text-[10px] px-2 py-1 bg-[#E6F2F2] hover:bg-[#d8ecec] rounded text-[#004D4D] cursor-pointer"
                >
                  + Sensitivity
                </button>
                <button
                  type="button"
                  onClick={() => setSymptomInput('Dull throbbing pain at night')}
                  className="text-[10px] px-2 py-1 bg-[#E6F2F2] hover:bg-[#d8ecec] rounded text-[#004D4D] cursor-pointer"
                >
                  + Throbbing
                </button>
              </div>

              <button
                type="submit"
                disabled={!symptomInput.trim()}
                className="w-full bg-[#008080] hover:bg-[#004D4D] disabled:opacity-40 text-white font-bold py-2 rounded-lg text-xs cursor-pointer transition-colors"
              >
                Log Symptom to Chart
              </button>
            </form>

            <div className="p-3 bg-[#E6F2F2] rounded-lg border border-[#008080]/30 text-xs text-[#004D4D] space-y-1">
              <div className="font-bold flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-[#008080]" />
                <span>Clinical Triage Protocol</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#3E6B6B]">
                Your reported notes are directly appended to your E2EE medical records. Dr. Sara will review this during your upcoming visit.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Simulated High-Res Digital Radiograph Modal */}
      {showXrayModal && selectedTooth && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#0F2A2A] text-white rounded-xl max-w-lg w-full border border-[#008080] overflow-hidden shadow-2xl">
            <div className="bg-[#004D4D] p-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Digital Periapical Radiograph</h3>
                <p className="text-xs text-[#E6F2F2]/80">Tooth #{selectedTooth.id} · Low-Dose Sensor</p>
              </div>
              <button
                onClick={() => setShowXrayModal(false)}
                className="text-white hover:text-[#E6F2F2]"
              >
                ✕
              </button>
            </div>

            <div className="p-6 text-center space-y-4">
              {/* Radiograph Visualization Canvas */}
              <div className="bg-black border border-gray-700 rounded-lg p-6 relative flex flex-col items-center justify-center min-h-[220px]">
                <div className="w-32 h-44 bg-gradient-to-b from-gray-600 via-gray-400 to-gray-700 rounded-t-3xl rounded-b-xl opacity-90 border border-gray-500 shadow-inner flex flex-col items-center justify-center p-2 relative overflow-hidden">
                  <div className="w-12 h-16 bg-white/80 rounded-t-xl mb-4 blur-[1px]"></div>
                  <div className="w-4 h-20 bg-gray-900/60 rounded-full blur-[0.5px]"></div>
                  <div className="absolute bottom-2 text-[9px] font-mono text-black font-bold bg-white/70 px-1 rounded">
                    ROOT APEX
                  </div>
                </div>
                <div className="mt-2 text-xs font-mono text-[#E6F2F2]">
                  EXPOSURE: 0.12s · D-SPEED PHOSPHOR · NPI-449102
                </div>
              </div>

              <div className="text-left text-xs bg-[#004D4D]/40 p-3 rounded border border-gray-700">
                <span className="font-bold text-[#E6F2F2]">Radiological Finding:</span> Intact lamina dura.
                No apical periapical radiolucency &gt; 1mm. Enamel margins stable.
              </div>

              <button
                onClick={() => setShowXrayModal(false)}
                className="w-full bg-[#008080] hover:bg-[#004D4D] text-white py-2 rounded-lg text-xs font-bold"
              >
                Close Radiograph Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

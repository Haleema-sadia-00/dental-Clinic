import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { MedicalRecordItem } from '../types';
import {
  ShieldCheck,
  Lock,
  Unlock,
  KeyRound,
  Download,
  RefreshCw,
  FileCode,
  FileText,
  Plus,
  Eye,
  CheckCircle,
  AlertCircle,
  Layers,
} from 'lucide-react';

export const MedicalRecordsVault: React.FC = () => {
  const {
    medicalRecords,
    isRecordsDecrypted,
    setIsRecordsDecrypted,
    encryptRecord,
    patient,
    healthMetrics,
    ehrSyncStatus,
    triggerEhrSync,
    logAudit,
    addNotification,
  } = usePatient();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedRecordForDetail, setSelectedRecordForDetail] = useState<MedicalRecordItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showFhirModal, setShowFhirModal] = useState(false);

  // New record form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MedicalRecordItem['category']>('clinical_note');
  const [newContent, setNewContent] = useState('');

  const filteredRecords = activeCategory === 'all'
    ? medicalRecords
    : medicalRecords.filter(r => r.category === activeCategory);

  const handleToggleEncryption = () => {
    const nextState = !isRecordsDecrypted;
    setIsRecordsDecrypted(nextState);
    logAudit(
      nextState ? 'DECRYPT_DATA' : 'VIEW_RECORD',
      'MedicalRecordsVault',
      nextState
        ? 'User initiated authenticated AES-256-GCM record decryption'
        : 'User locked vault view to raw encrypted ciphertext'
    );
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    await encryptRecord(newTitle, newCategory, newContent);
    setNewTitle('');
    setNewContent('');
    setShowAddModal(false);
  };

  const generateFhirJson = () => {
    const bundle = {
      resourceType: 'Bundle',
      id: `dentcare-bundle-${patient.id}`,
      type: 'document',
      timestamp: new Date().toISOString(),
      entry: [
        {
          fullUrl: `urn:uuid:patient-${patient.id}`,
          resource: {
            resourceType: 'Patient',
            id: patient.id,
            name: [{ family: 'Raza', given: ['Ali'] }],
            gender: 'male',
            birthDate: patient.dob,
            telecom: [{ system: 'phone', value: patient.phone }],
            managingOrganization: { display: 'DentCare Dental Clinic' },
          },
        },
        ...medicalRecords.map(rec => ({
          fullUrl: `urn:uuid:${rec.id}`,
          resource: {
            resourceType: rec.fhirResourceType.split('/')[0] || 'DocumentReference',
            id: rec.id,
            status: 'final',
            type: { text: rec.title },
            subject: { reference: `Patient/${patient.id}` },
            date: rec.date,
            description: rec.summary,
            security: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/v3-Confidentiality',
                code: 'R',
                display: 'Restricted (HIPAA/E2EE Protected)',
              },
            ],
          },
        })),
      ],
    };
    return JSON.stringify(bundle, null, 2);
  };

  const downloadFhirExport = () => {
    const dataStr = generateFhirJson();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DentCare_FHIR_Records_${patient.id}.json`;
    link.click();
    URL.revokeObjectURL(url);

    logAudit('EXPORT_EHR', 'FHIR-Export', 'Patient downloaded complete FHIR R4 clinical JSON bundle');
    addNotification('FHIR Export Generated', 'Your health record was exported in interoperable FHIR R4 JSON format.', 'clinical_alert');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Encryption Status & EHR Sync */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E6F2F2]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg text-[#004D4D]">
                End-to-End Encrypted Medical Records & EHR Vault
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D]">
                AES-256-GCM Active
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B] mt-0.5">
              Client-side zero-knowledge encryption ensures your private health information (PHI) is inaccessible to unauthorized third parties.
            </p>
          </div>

          {/* Quick Actions: Encryption Toggle & EHR Sync */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleToggleEncryption}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer border ${
                isRecordsDecrypted
                  ? 'bg-[#008080] text-white border-[#008080]'
                  : 'bg-white text-[#004D4D] border-[#FF6F61]'
              }`}
              title="Toggle between decrypted human view and raw ciphertext"
            >
              {isRecordsDecrypted ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Decrypted Plaintext View</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-[#FF6F61]" />
                  <span>Raw Ciphertext (Encrypted)</span>
                </>
              )}
            </button>

            <button
              onClick={() => triggerEhrSync()}
              disabled={ehrSyncStatus.isSyncing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[#F8FAFA] text-[#004D4D] border border-[#C9DADA] hover:bg-[#E6F2F2] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#008080] ${ehrSyncStatus.isSyncing ? 'animate-spin' : ''}`} />
              <span>{ehrSyncStatus.isSyncing ? 'Syncing...' : 'Sync with Clinic EHR'}</span>
            </button>

            <button
              onClick={() => setShowFhirModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[#F8FAFA] text-[#004D4D] border border-[#C9DADA] hover:bg-[#E6F2F2] transition-colors cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5 text-[#008080]" />
              <span>FHIR R4 Export</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-[#008080] hover:bg-[#004D4D] text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Secure Note</span>
            </button>
          </div>
        </div>

        {/* Security Key & Interoperability Specs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 text-xs">
          <div className="p-3 bg-[#F8FAFA] rounded-lg border border-[#C9DADA] space-y-1">
            <div className="text-[#3E6B6B] flex items-center justify-between">
              <span>Cryptographic Standard:</span>
              <span className="font-mono text-[#008080] font-bold">AES-GCM 256</span>
            </div>
            <div className="font-mono text-[10px] text-[#004D4D] truncate">
              PBKDF2-SHA256 (100k Iterations)
            </div>
          </div>

          <div className="p-3 bg-[#F8FAFA] rounded-lg border border-[#C9DADA] space-y-1">
            <div className="text-[#3E6B6B] flex items-center justify-between">
              <span>EHR Gateway Protocol:</span>
              <span className="font-mono text-[#008080] font-bold">HL7 / FHIR R4</span>
            </div>
            <div className="text-[10px] text-[#004D4D] truncate">
              Last Synced: {ehrSyncStatus.lastSynced}
            </div>
          </div>

          <div className="p-3 bg-[#F8FAFA] rounded-lg border border-[#C9DADA] space-y-1">
            <div className="text-[#3E6B6B] flex items-center justify-between">
              <span>HIPAA Compliance Level:</span>
              <span className="font-bold text-[#008080]">Level 4 (Audit Logged)</span>
            </div>
            <div className="text-[10px] text-[#004D4D] truncate">
              BAA Verified · 100% On-Device Decryption
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 text-xs font-semibold">
        {[
          { id: 'all', label: 'All Records' },
          { id: 'clinical_note', label: 'Clinical Chart Notes' },
          { id: 'xray_report', label: 'Radiology & X-Rays' },
          { id: 'treatment_plan', label: 'Treatment Plans' },
          { id: 'allergy_record', label: 'Allergies & Contraindications' },
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              activeCategory === cat.id
                ? 'bg-[#008080] text-white border-[#008080]'
                : 'bg-white text-[#004D4D] border-[#C9DADA] hover:bg-[#E6F2F2]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Records Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRecords.map(rec => (
          <div
            key={rec.id}
            onClick={() => {
              setSelectedRecordForDetail(rec);
              logAudit('VIEW_RECORD', `Record-${rec.id}`, `User inspected record: ${rec.title}`);
            }}
            className="bg-white border border-[#C9DADA] hover:border-[#008080] rounded-xl p-5 shadow-xs transition-all cursor-pointer space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#3E6B6B]">
                  {rec.category.replace('_', ' ')}
                </span>
                <h3 className="font-bold text-sm text-[#004D4D] mt-0.5">
                  {rec.title}
                </h3>
              </div>
              <span className="text-[10px] font-mono text-[#3E6B6B] whitespace-nowrap">
                {rec.date}
              </span>
            </div>

            <p className="text-xs text-[#0F2A2A] leading-relaxed line-clamp-2">
              {rec.summary}
            </p>

            {/* Content Preview (decrypted vs ciphertext) */}
            <div className="p-3 bg-[#F8FAFA] rounded-lg border border-[#C9DADA] text-xs font-mono">
              <div className="flex items-center justify-between text-[10px] text-[#3E6B6B] mb-1 font-sans">
                <span className="font-semibold">
                  {isRecordsDecrypted ? 'Decrypted Medical Record' : 'Raw Ciphertext Payload'}
                </span>
                <span>{isRecordsDecrypted ? '✓ Authenticated' : '🔒 Protected'}</span>
              </div>
              <div className="text-[11px] text-[#004D4D] line-clamp-3">
                {isRecordsDecrypted ? rec.decryptedContent : rec.encryptedContent}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E6F2F2] text-xs">
              <span className="text-[#3E6B6B] truncate">Provider: {rec.provider}</span>
              <span className="text-[#008080] font-bold hover:underline flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                <span>Inspect Record</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Record Deep Inspector Modal */}
      {selectedRecordForDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full border border-[#008080] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#E6F2F2]" />
                <h3 className="font-bold text-sm">Protected Health Information (PHI) Record</h3>
              </div>
              <button
                onClick={() => setSelectedRecordForDetail(null)}
                className="text-white hover:text-[#E6F2F2]"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#008080]">
                  {selectedRecordForDetail.category.replace('_', ' ')}
                </span>
                <h2 className="text-lg font-bold text-[#004D4D]">
                  {selectedRecordForDetail.title}
                </h2>
                <div className="flex items-center gap-3 text-[#3E6B6B] mt-1">
                  <span>Date: {selectedRecordForDetail.date}</span>
                  <span>·</span>
                  <span>Provider: {selectedRecordForDetail.provider}</span>
                  <span>·</span>
                  <span>FHIR: {selectedRecordForDetail.fhirResourceType}</span>
                </div>
              </div>

              {/* Decrypted Full Note */}
              <div className="space-y-1.5">
                <div className="font-bold text-[#004D4D]">Clinical Record Transcription:</div>
                <div className="p-4 bg-[#F8FAFA] rounded-xl border border-[#C9DADA] font-mono text-xs whitespace-pre-line leading-relaxed text-[#0F2A2A]">
                  {selectedRecordForDetail.decryptedContent}
                </div>
              </div>

              {/* Raw Ciphertext Proof */}
              <div className="space-y-1.5">
                <div className="font-bold text-[#004D4D] flex items-center justify-between">
                  <span>Cryptographic Ciphertext Envelope (AES-256-GCM):</span>
                  <span className="text-[10px] text-[#008080]">SHA-256 Auth Tag</span>
                </div>
                <div className="p-3 bg-black text-[#7FD6D6] rounded-xl font-mono text-[11px] break-all">
                  {selectedRecordForDetail.encryptedContent}
                </div>
              </div>

              <div className="p-3 bg-[#E6F2F2] rounded-lg border border-[#008080]/30 text-[#004D4D] flex items-center justify-between">
                <span>HIPAA Audit ID: AUDIT-PH-${selectedRecordForDetail.id}</span>
                <span className="font-semibold text-[#008080]">Logged to Audit Trail</span>
              </div>
            </div>

            <div className="p-4 bg-[#F8FAFA] border-t border-[#C9DADA] flex justify-end">
              <button
                onClick={() => setSelectedRecordForDetail(null)}
                className="bg-[#008080] hover:bg-[#004D4D] text-white font-bold py-2 px-4 rounded-lg text-xs"
              >
                Close Record Viewer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Secure Clinical Note Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full border border-[#C9DADA] shadow-2xl overflow-hidden">
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Add Client-Side Encrypted Record</h3>
              <button onClick={() => setShowAddModal(false)} className="text-white">✕</button>
            </div>

            <form onSubmit={handleCreateRecord} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#004D4D] mb-1">Record Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Post-Extraction Recovery Log"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-[#F8FAFA] border border-[#C9DADA] rounded-lg focus:outline-none focus:border-[#008080]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#004D4D] mb-1">Category:</label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as any)}
                  className="w-full p-2.5 bg-[#F8FAFA] border border-[#C9DADA] rounded-lg focus:outline-none focus:border-[#008080]"
                >
                  <option value="clinical_note">Clinical Chart Note</option>
                  <option value="xray_report">Radiology & X-Ray</option>
                  <option value="treatment_plan">Treatment Plan</option>
                  <option value="allergy_record">Allergy & Contraindication</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#004D4D] mb-1">Private Medical Notes:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter medical details. Data is encrypted using AES-GCM prior to storage."
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  className="w-full p-2.5 bg-[#F8FAFA] border border-[#C9DADA] rounded-lg focus:outline-none focus:border-[#008080]"
                />
              </div>

              <div className="p-3 bg-[#E6F2F2] rounded-lg text-[#004D4D] text-[11px]">
                🔒 <strong>Zero Knowledge:</strong> Content is encrypted with your 256-bit local cryptographic key before writing to the database.
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#008080] hover:bg-[#004D4D] text-white py-2.5 rounded-lg font-bold"
                >
                  Encrypt & Save Record
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 border border-[#C9DADA] rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FHIR Export JSON Modal */}
      {showFhirModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full border border-[#008080] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-[#E6F2F2]" />
                <h3 className="font-bold text-sm">FHIR R4 Standard Clinical Export</h3>
              </div>
              <button onClick={() => setShowFhirModal(false)} className="text-white">✕</button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <p className="text-[#3E6B6B]">
                HL7 FHIR R4 Bundle compliant with US Core Implementation Guide 2026. This bundle can be imported directly into external Hospital EHRs (Epic MyChart, Cerner, OpenDental, AthenaHealth).
              </p>

              <pre className="bg-[#0A1C1C] text-[#7FD6D6] p-4 rounded-xl font-mono text-[11px] overflow-x-auto max-h-72">
                {generateFhirJson()}
              </pre>

              <div className="flex gap-2">
                <button
                  onClick={downloadFhirExport}
                  className="flex-1 bg-[#008080] hover:bg-[#004D4D] text-white py-2.5 rounded-lg font-bold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download FHIR Bundle JSON</span>
                </button>
                <button
                  onClick={() => setShowFhirModal(false)}
                  className="px-4 py-2.5 border border-[#C9DADA] rounded-lg text-[#004D4D] font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

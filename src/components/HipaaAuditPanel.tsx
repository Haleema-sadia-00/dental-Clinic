import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import {
  ShieldCheck,
  Lock,
  FileText,
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Key,
  Database,
  Eye,
} from 'lucide-react';

export const HipaaAuditPanel: React.FC = () => {
  const { auditLogs, patient, lockSession, sessionTimeoutSeconds } = usePatient();
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const filteredLogs = filterAction === 'ALL'
    ? auditLogs
    : auditLogs.filter(l => l.action === filterAction);

  const downloadAuditCsv = () => {
    const headers = ['Timestamp', 'Action', 'Actor ID', 'Actor Role', 'Resource', 'IP Address', 'Status', 'Details'];
    const rows = auditLogs.map(l => [
      `"${l.timestamp}"`,
      `"${l.action}"`,
      `"${l.actorId}"`,
      `"${l.actorRole}"`,
      `"${l.targetResource}"`,
      `"${l.ipAddress}"`,
      `"${l.status}"`,
      `"${l.details.replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `DentCare_HIPAA_Audit_Trail_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6F2F2]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg text-[#004D4D]">
                HIPAA Security & Immutable Access Audit Trail
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D]">
                45 CFR § 164.312(b)
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B] mt-0.5">
              Comprehensive tamper-evident logging of every medical record access, decryption operation, and export event.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={downloadAuditCsv}
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-[#008080] hover:bg-[#004D4D] text-white cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit Trail (CSV)</span>
            </button>
          </div>
        </div>

        {/* Security Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-4 text-xs">
          <div className="p-3 bg-[#F8FAFA] rounded-xl border border-[#C9DADA] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#004D4D]">
              <Lock className="w-3.5 h-3.5 text-[#008080]" />
              <span>Encryption Status</span>
            </div>
            <p className="text-[11px] text-[#3E6B6B]">
              AES-256-GCM zero-knowledge client vault active.
            </p>
          </div>

          <div className="p-3 bg-[#F8FAFA] rounded-xl border border-[#C9DADA] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#004D4D]">
              <Clock className="w-3.5 h-3.5 text-[#008080]" />
              <span>Auto-Lock Timeout</span>
            </div>
            <p className="text-[11px] text-[#3E6B6B]">
              15 min HIPAA inactivity policy. Next lock in {Math.floor(sessionTimeoutSeconds / 60)}m.
            </p>
          </div>

          <div className="p-3 bg-[#F8FAFA] rounded-xl border border-[#C9DADA] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#004D4D]">
              <Database className="w-3.5 h-3.5 text-[#008080]" />
              <span>RBAC Boundary</span>
            </div>
            <p className="text-[11px] text-[#3E6B6B]">
              Patient Role restricted strictly to patient ID: {patient.id}.
            </p>
          </div>

          <div className="p-3 bg-[#F8FAFA] rounded-xl border border-[#C9DADA] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#004D4D]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#008080]" />
              <span>BAA Agreement</span>
            </div>
            <p className="text-[11px] text-[#3E6B6B]">
              Signed Business Associate Agreement on file with DentCare LLC.
            </p>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6F2F2]">
          <div>
            <h3 className="font-bold text-base text-[#004D4D]">Immutable Access Events Log</h3>
            <p className="text-xs text-[#3E6B6B]">
              Every user interaction with private health information is permanently documented.
            </p>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
            {['ALL', 'LOGIN', 'VIEW_RECORD', 'DECRYPT_DATA', 'EXPORT_EHR', 'PAYMENT_PROCESSED'].map(act => (
              <button
                key={act}
                onClick={() => setFilterAction(act)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filterAction === act
                    ? 'bg-[#008080] text-white'
                    : 'bg-[#F8FAFA] text-[#004D4D] border border-[#C9DADA] hover:bg-[#E6F2F2]'
                }`}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        <div className="border border-[#C9DADA] rounded-lg overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#004D4D] text-white">
              <tr>
                <th className="p-3">Timestamp (UTC)</th>
                <th className="p-3">Action Type</th>
                <th className="p-3">Actor Role</th>
                <th className="p-3">Target Resource</th>
                <th className="p-3">Client IP</th>
                <th className="p-3">Status</th>
                <th className="p-3">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6F2F2] font-mono text-[11px]">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-[#F8FAFA] transition-colors">
                  <td className="p-3 text-[#3E6B6B] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="p-3 font-bold text-[#004D4D] whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="p-3 text-[#0F2A2A] whitespace-nowrap font-sans">
                    {log.actorRole}
                  </td>
                  <td className="p-3 text-[#008080] font-bold whitespace-nowrap">
                    {log.targetResource}
                  </td>
                  <td className="p-3 text-[#3E6B6B] whitespace-nowrap">
                    {log.ipAddress.split(' ')[0]}
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-sans ${
                        log.status === 'SUCCESS'
                          ? 'bg-[#E6F2F2] text-[#004D4D]'
                          : 'bg-white border border-[#FF6F61] text-[#004D4D]'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="p-3 font-sans text-xs text-[#0F2A2A] max-w-sm truncate">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

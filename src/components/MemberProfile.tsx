import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import {
  User,
  Shield,
  ShieldCheck,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Heart,
  AlertCircle,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Users,
  Lock,
  LogOut,
  Download,
  Printer,
  Sparkles,
  HeartPulse,
  UserPlus,
  Database,
  RefreshCw,
  Info,
  Check,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { PatientProfile } from '../types';

export const MemberProfile: React.FC = () => {
  const {
    patient,
    savedPatients,
    updatePatientProfile,
    switchPatient,
    addFamilyMember,
    setIsAuthModalOpen,
    setAuthModalMode,
    logout,
    isAuthenticated,
    healthMetrics,
    wellnessData,
    logAudit,
    addNotification,
    ehrSyncStatus,
    triggerEhrSync,
  } = usePatient();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<PatientProfile>({ ...patient });
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newAllergy, setNewAllergy] = useState('');

  // Add Family Member Modal State
  const [showAddFamilyModal, setShowAddFamilyModal] = useState(false);
  const [familyData, setFamilyData] = useState({
    name: '',
    relation: 'Child / Dependent',
    dob: '2018-05-20',
    gender: 'Female',
    allergies: 'No known allergies',
    insurancePolicyNumber: `${patient.insurancePolicyNumber || 'POL-DNT'}-02`,
  });

  // Keep form data synced when active patient changes
  React.useEffect(() => {
    setFormData({ ...patient });
  }, [patient]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePatientProfile(formData);
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4500);
  };

  const handleAddAllergy = () => {
    if (!newAllergy.trim()) return;
    const updated = [...(formData.allergies || []), newAllergy.trim()];
    setFormData({ ...formData, allergies: updated });
    setNewAllergy('');
  };

  const handleRemoveAllergy = (index: number) => {
    const updated = formData.allergies.filter((_, i) => i !== index);
    setFormData({ ...formData, allergies: updated });
  };

  const handlePrintSummary = () => {
    logAudit('EXPORT_EHR', 'Profile-Summary', 'Exported patient dental health profile summary');
    window.print();
  };

  const handleCreateFamilyMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!familyData.name.trim()) return;

    const allergyList = familyData.allergies.trim()
      ? familyData.allergies.split(',').map(s => s.trim())
      : ['No known allergies documented'];

    addFamilyMember({
      name: familyData.name.trim(),
      dob: familyData.dob,
      gender: familyData.gender,
      allergies: allergyList,
      emergencyContact: `${patient.name} (${familyData.relation}) - ${patient.phone}`,
      insurancePolicyNumber: familyData.insurancePolicyNumber,
    });

    setShowAddFamilyModal(false);
    setFamilyData({
      name: '',
      relation: 'Child / Dependent',
      dob: '2018-05-20',
      gender: 'Female',
      allergies: 'No known allergies',
      insurancePolicyNumber: `${patient.insurancePolicyNumber || 'POL-DNT'}-03`,
    });
  };

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Top Banner: Member Profile Header */}
      <div className="bg-white rounded-2xl border border-[#C9DADA] p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#004D4D] text-white font-extrabold text-2xl flex items-center justify-center shrink-0 shadow-sm border-2 border-white">
            {formData.avatarInitials}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#004D4D] tracking-tight">
                {formData.name}
              </h1>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D] border border-[#008080]/30">
                {formData.id}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>Active Member Profile</span>
              </span>
            </div>

            <p className="text-xs text-[#3E6B6B]">
              Primary Dentist: <span className="font-bold text-[#004D4D]">{formData.primaryDentist}</span> · Member since {formData.memberSince || 'August 2024'}
            </p>

            <div className="flex items-center gap-3 text-xs text-[#3E6B6B] pt-1 flex-wrap">
              <span>Oral Score: <strong className="text-[#004D4D]">{healthMetrics.dentalHealthScore}/100</strong></span>
              <span>·</span>
              <span>Last cleaning: <strong className="text-[#004D4D]">{wellnessData.lastCleaningDate}</strong></span>
              <span>·</span>
              <span className="text-emerald-700 font-medium">Local HIPAA Storage: Active</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start md:self-center flex-wrap">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-[#008080] text-white hover:bg-[#004D4D] shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>Edit Details</span>
            </button>
          ) : (
            <button
              onClick={handleSave}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save Details</span>
            </button>
          )}

          <button
            onClick={() => {
              setAuthModalMode('switch_patient');
              setIsAuthModalOpen(true);
            }}
            className="px-3.5 py-2.5 rounded-xl font-semibold text-xs border border-[#C9DADA] hover:border-[#008080] text-[#004D4D] bg-[#F8FAFA] hover:bg-[#E6F2F2] transition-colors cursor-pointer flex items-center gap-1.5"
            title="Switch Patient Account"
          >
            <Users className="w-4 h-4 text-[#008080]" />
            <span className="hidden sm:inline">Switch Patient ({savedPatients.length})</span>
            <span className="sm:hidden">Switch ({savedPatients.length})</span>
          </button>

          <button
            onClick={() => {
              setAuthModalMode('sign_up');
              setIsAuthModalOpen(true);
            }}
            className="px-3 py-2.5 rounded-xl font-semibold text-xs border border-[#C9DADA] hover:border-[#008080] text-[#004D4D] bg-[#F8FAFA] hover:bg-[#E6F2F2] transition-colors cursor-pointer flex items-center gap-1.5"
            title="Register New Account"
          >
            <UserPlus className="w-4 h-4 text-[#008080]" />
            <span className="hidden md:inline">Sign Up / New</span>
          </button>

          <button
            onClick={handlePrintSummary}
            className="p-2.5 rounded-xl border border-[#C9DADA] hover:border-[#008080] text-[#004D4D] bg-[#F8FAFA] transition-colors cursor-pointer"
            title="Print Patient Health Summary"
          >
            <Printer className="w-4 h-4 text-[#3E6B6B]" />
          </button>
        </div>
      </div>

      {/* Save Success Banner */}
      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-400 rounded-2xl text-xs text-emerald-950 font-bold flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Profile and health records successfully updated and encrypted in local browser storage!</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-800">45 CFR § 164.312 Verified</span>
        </div>
      )}

      {/* ARCHITECTURE & STORAGE EXPLANATION CARD (Answers how details are saved and profiles added) */}
      <div className="bg-[#E6F2F2]/60 rounded-2xl border border-[#008080]/30 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#008080]" />
              <h3 className="font-extrabold text-sm text-[#004D4D]">
                How Details Are Saved & Secured in DentCare
              </h3>
              <span className="text-[10px] bg-white text-[#004D4D] font-mono px-2 py-0.5 rounded border border-[#008080]/30 font-semibold">
                Offline-First Persistent Storage
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B] leading-relaxed">
              All profile edits, personal demographics, insurance cards, and family profiles are automatically preserved in your browser's persistent client-side database (<code className="font-mono text-[11px] text-[#004D4D] font-bold">dentcare_saved_patients_v2</code>). Even when you refresh or close the tab, your details remain safe and synchronized.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => triggerEhrSync()}
              disabled={ehrSyncStatus.isSyncing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white text-[#004D4D] border border-[#C9DADA] hover:border-[#008080] hover:bg-[#F8FAFA] shadow-2xs transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#008080] ${ehrSyncStatus.isSyncing ? 'animate-spin' : ''}`} />
              <span>{ehrSyncStatus.isSyncing ? 'Syncing...' : 'Sync with Clinic EHR'}</span>
            </button>
            <button
              onClick={() => setShowAddFamilyModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#004D4D] text-white hover:bg-[#008080] shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Family Member</span>
            </button>
          </div>
        </div>
      </div>

      {/* FAMILY & DEPENDENT PROFILES MANAGER */}
      <div className="bg-white rounded-2xl border border-[#C9DADA] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#008080]" />
            <h3 className="font-extrabold text-base text-[#004D4D]">
              Family & Dependent Dental Profiles ({savedPatients.length})
            </h3>
          </div>
          <button
            onClick={() => setShowAddFamilyModal(true)}
            className="text-xs font-bold text-[#008080] hover:text-[#004D4D] flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Dependent</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {savedPatients.map((p: PatientProfile) => {
            const isCurrent = p.id === patient.id;
            return (
              <div
                key={p.id}
                onClick={() => switchPatient(p.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isCurrent
                    ? 'bg-[#E6F2F2] border-[#008080] shadow-xs ring-1 ring-[#008080]'
                    : 'bg-[#F8FAFA] hover:bg-white border-[#C9DADA] hover:border-[#008080]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#004D4D] text-white font-bold flex items-center justify-center text-xs shrink-0">
                      {p.avatarInitials}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-[#004D4D] flex items-center gap-1.5">
                        <span>{p.name}</span>
                        {isCurrent && (
                          <span className="text-[9px] bg-[#008080] text-white font-bold px-1.5 py-0.2 rounded">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#3E6B6B] font-mono">{p.id} · {p.gender}</div>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-[#004D4D] bg-white px-2 py-0.5 rounded border border-[#C9DADA]">
                    Score {p.dentalHealthScore}
                  </span>
                </div>

                <div className="text-[11px] text-[#3E6B6B] space-y-0.5 pt-1 border-t border-[#E6F2F2]">
                  <div>Policy: <span className="font-mono text-[#004D4D] font-semibold">{p.insurancePolicyNumber}</span></div>
                  <div>Primary Dentist: <span className="text-[#004D4D] font-semibold">{p.primaryDentist}</span></div>
                </div>

                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[10px] text-[#3E6B6B]">
                    {p.allergies?.length ? `${p.allergies.length} documented alert` : 'No allergies'}
                  </span>
                  {!isCurrent ? (
                    <span className="text-[11px] font-bold text-[#008080] hover:underline flex items-center gap-0.5">
                      <span>Switch to Profile</span>
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-0.5">
                      <Check className="w-3 h-3" />
                      <span>Current Active</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Profile Form Sections */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SECTION 1: Personal & Demographics */}
          <div className="bg-white rounded-2xl border border-[#C9DADA] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#008080]" />
                <h3 className="font-extrabold text-base text-[#004D4D]">Personal Demographics</h3>
              </div>
              <span className="text-[10px] text-[#3E6B6B] font-mono">HIPAA Secured</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Full Legal Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                    required
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Date of Birth</label>
                {isEditing ? (
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={e => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.dob}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Gender</label>
                {isEditing ? (
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.gender}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Blood Type</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.bloodType || 'O+'}
                    onChange={e => setFormData({ ...formData, bloodType: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.bloodType || 'O+'}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Mobile Phone</label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Email Address</label>
                {isEditing ? (
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Mailing Address</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.address}
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.address}</p>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: Dental Insurance & Coverage */}
          <div className="bg-white rounded-2xl border border-[#C9DADA] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#008080]" />
                <h3 className="font-extrabold text-base text-[#004D4D]">Dental Insurance & Plan</h3>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                Verified Coverage
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Insurance Provider</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.insuranceProvider}
                    onChange={e => setFormData({ ...formData, insuranceProvider: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.insuranceProvider}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">Policy ID / Member #</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.insurancePolicyNumber}
                      onChange={e => setFormData({ ...formData, insurancePolicyNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden font-mono"
                    />
                  ) : (
                    <p className="text-xs text-[#0F2A2A] font-semibold py-1.5 font-mono">{formData.insurancePolicyNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">Group ID #</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.insuranceGroupNumber}
                      onChange={e => setFormData({ ...formData, insuranceGroupNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden font-mono"
                    />
                  ) : (
                    <p className="text-xs text-[#0F2A2A] font-semibold py-1.5 font-mono">{formData.insuranceGroupNumber}</p>
                  )}
                </div>
              </div>

              {/* Coverage Breakdown Box */}
              <div className="bg-[#F8FAFA] p-3.5 rounded-xl border border-[#C9DADA] space-y-2 text-xs">
                <span className="font-bold text-[#004D4D] block">Benefit Tier Summary:</span>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-white rounded-lg border border-[#C9DADA]">
                    <div className="text-[10px] text-[#3E6B6B]">Preventive</div>
                    <div className="font-extrabold text-[#004D4D] text-sm">100% Covered</div>
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-[#C9DADA]">
                    <div className="text-[10px] text-[#3E6B6B]">Restorative</div>
                    <div className="font-extrabold text-[#004D4D] text-sm">80% Covered</div>
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-[#C9DADA]">
                    <div className="text-[10px] text-[#3E6B6B]">Major / Surgery</div>
                    <div className="font-extrabold text-[#004D4D] text-sm">50% Covered</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: Medical Alerts & Known Allergies */}
          <div className="bg-white rounded-2xl border border-[#C9DADA] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#FF6F61]" />
                <h3 className="font-extrabold text-base text-[#004D4D]">Allergies & Medical Alerts</h3>
              </div>
              <span className="text-[10px] text-[#3E6B6B]">Clinical Safety Flag</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-2">
                {formData.allergies?.map((allergy, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-red-50/70 border border-[#FF6F61] rounded-xl flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#FF6F61] shrink-0" />
                      <span className="font-bold text-[#004D4D]">{allergy}</span>
                    </div>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAllergy(idx)}
                        className="text-[#FF6F61] hover:text-red-700 p-1 cursor-pointer"
                        title="Remove allergy"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {isEditing && (
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    value={newAllergy}
                    onChange={e => setNewAllergy(e.target.value)}
                    placeholder="Add documented allergy..."
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={handleAddAllergy}
                    className="px-3 py-2 bg-[#008080] hover:bg-[#004D4D] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* SECTION 4: Emergency Contact & Security PIN */}
          <div className="bg-white rounded-2xl border border-[#C9DADA] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#008080]" />
                <h3 className="font-extrabold text-base text-[#004D4D]">Emergency Contact & Security</h3>
              </div>
              <span className="text-[10px] text-[#3E6B6B]">Next of Kin</span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Emergency Contact Details</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.emergencyContact}
                    onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                    placeholder="Name (Relationship) - Phone"
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.emergencyContact}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Assigned Primary Dentist</label>
                {isEditing ? (
                  <select
                    value={formData.primaryDentist}
                    onChange={e => setFormData({ ...formData, primaryDentist: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  >
                    <option value="Dr. Sara Khan, DDS">Dr. Sara Khan, DDS (Endodontics & Surgery)</option>
                    <option value="Dr. Omar Ali, BDS, MDS">Dr. Omar Ali, BDS, MDS (Restorative & Ortho)</option>
                  </select>
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5">{formData.primaryDentist}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">
                  4-Digit Security PIN (Login & Session Unlock)
                </label>
                {isEditing ? (
                  <input
                    type="password"
                    maxLength={6}
                    value={formData.pinCode || '1234'}
                    onChange={e => setFormData({ ...formData, pinCode: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden font-mono tracking-widest"
                    placeholder="1234"
                  />
                ) : (
                  <p className="text-xs text-[#0F2A2A] font-semibold py-1.5 font-mono">•••• (Set to: {formData.pinCode || '1234'})</p>
                )}
              </div>

              <div className="pt-2 border-t border-[#E6F2F2] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#004D4D]">HIPAA Consent & Acknowledgement</div>
                  <div className="text-[11px] text-[#3E6B6B]">Signed on {formData.hipaaConsentDate || '2026-08-15'}</div>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Compliant</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Save Bar when in Editing Mode */}
        {isEditing && (
          <div className="p-4 bg-white rounded-2xl border border-[#008080] flex items-center justify-between gap-4 shadow-sm animate-in fade-in sticky bottom-4 z-20">
            <span className="text-xs text-[#004D4D] font-medium">
              You have unsaved changes in your profile. Click Save to persist to local storage.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormData({ ...patient });
                  setIsEditing(false);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-[#C9DADA] hover:bg-[#F8FAFA] text-[#004D4D] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold rounded-xl bg-[#008080] hover:bg-[#004D4D] text-white shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Save Patient Changes</span>
              </button>
            </div>
          </div>
        )}
      </form>

      {/* QUICK ADD FAMILY MEMBER / DEPENDENT MODAL */}
      {showAddFamilyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#C9DADA] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#008080]" />
                <h3 className="font-extrabold text-base">Add Family Member / Dependent</h3>
              </div>
              <button
                onClick={() => setShowAddFamilyModal(false)}
                className="p-1 rounded-lg text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateFamilyMember} className="p-5 space-y-4 text-xs">
              <p className="text-[#3E6B6B]">
                Create a dependent profile linked to your primary account. Dental records and recalls will be managed individually.
              </p>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Full Legal Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ayesha Raza"
                  value={familyData.name}
                  onChange={e => setFamilyData({ ...familyData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">Relationship</label>
                  <select
                    value={familyData.relation}
                    onChange={e => setFamilyData({ ...familyData, relation: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  >
                    <option value="Child / Dependent">Child / Dependent</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Parent">Parent</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">Gender</label>
                  <select
                    value={familyData.gender}
                    onChange={e => setFamilyData({ ...familyData, gender: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={familyData.dob}
                    onChange={e => setFamilyData({ ...familyData, dob: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">Dental Policy #</label>
                  <input
                    type="text"
                    value={familyData.insurancePolicyNumber}
                    onChange={e => setFamilyData({ ...familyData, insurancePolicyNumber: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#004D4D] mb-1">Documented Allergies</label>
                <input
                  type="text"
                  placeholder="e.g. Latex allergy, or leave as No known allergies"
                  value={familyData.allergies}
                  onChange={e => setFamilyData({ ...familyData, allergies: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#C9DADA] bg-[#F8FAFA] focus:bg-white focus:border-[#008080] outline-hidden"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddFamilyModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#004D4D] hover:bg-[#F8FAFA] border border-[#C9DADA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#008080] hover:bg-[#004D4D] shadow-xs cursor-pointer"
                >
                  Save & Add Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

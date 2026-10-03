import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import {
  ShieldCheck,
  X,
  User,
  Lock,
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Users,
  UserPlus,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { PatientProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'sign_in' | 'sign_up' | 'switch_patient';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'sign_in',
}) => {
  const {
    patient,
    savedPatients,
    login,
    signup,
    switchPatient,
    isAuthenticated,
    logout,
  } = usePatient();

  const [mode, setMode] = useState<'sign_in' | 'sign_up' | 'switch_patient'>(initialMode);
  
  // Sign in form
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPin, setSignInPin] = useState('');
  const [signInError, setSignInError] = useState<string | null>(null);

  // Sign up form
  const [signUpData, setSignUpData] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '1995-06-15',
    gender: 'Male',
    insuranceProvider: 'Delta Dental Premier PPO',
    insurancePolicyNumber: 'POL-DNT-881902',
    allergies: 'No known allergies',
    primaryDentist: 'Dr. Sara Khan, DDS',
    pinCode: '1234',
    hipaaConsent: true,
  });
  const [signUpError, setSignUpError] = useState<string | null>(null);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);

    const success = login(signInEmail, signInPin);
    if (success) {
      onClose();
    } else {
      setSignInError('Invalid credentials. (Try Ali Raza: ali.raza@example.com / PIN: 1234)');
    }
  };

  const handleQuickDemoSignIn = (patientProfile: PatientProfile) => {
    login(patientProfile.email, patientProfile.pinCode || '1234');
    onClose();
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError(null);

    if (!signUpData.name.trim() || !signUpData.email.trim() || !signUpData.phone.trim()) {
      setSignUpError('Please fill in your name, email, and phone number.');
      return;
    }

    if (!signUpData.hipaaConsent) {
      setSignUpError('You must accept the HIPAA privacy acknowledgement to register.');
      return;
    }

    const allergyArray = signUpData.allergies.trim()
      ? signUpData.allergies.split(',').map(s => s.trim())
      : ['No known allergies documented'];

    signup({
      name: signUpData.name,
      email: signUpData.email,
      phone: signUpData.phone,
      dob: signUpData.dob,
      gender: signUpData.gender,
      insuranceProvider: signUpData.insuranceProvider,
      insurancePolicyNumber: signUpData.insurancePolicyNumber,
      allergies: allergyArray,
      primaryDentist: signUpData.primaryDentist,
      pinCode: signUpData.pinCode || '1234',
    });

    setSignUpSuccess(true);
    setTimeout(() => {
      setSignUpSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-[#C9DADA] shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="bg-[#004D4D] text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#008080] flex items-center justify-center text-lg">
              🦷
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">DentCare Patient Account Hub</h3>
              <p className="text-[11px] text-[#E6F2F2]/80">HIPAA Secure Authentication & Member Profile</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#C9DADA] bg-[#F8FAFA] text-xs font-bold">
          <button
            onClick={() => setMode('sign_in')}
            className={`flex-1 py-3 text-center transition-colors cursor-pointer border-b-2 ${
              mode === 'sign_in'
                ? 'border-[#008080] text-[#004D4D] bg-white'
                : 'border-transparent text-[#3E6B6B] hover:text-[#004D4D]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode('sign_up')}
            className={`flex-1 py-3 text-center transition-colors cursor-pointer border-b-2 ${
              mode === 'sign_up'
                ? 'border-[#008080] text-[#004D4D] bg-white'
                : 'border-transparent text-[#3E6B6B] hover:text-[#004D4D]'
            }`}
          >
            Register Patient
          </button>
          <button
            onClick={() => setMode('switch_patient')}
            className={`flex-1 py-3 text-center transition-colors cursor-pointer border-b-2 ${
              mode === 'switch_patient'
                ? 'border-[#008080] text-[#004D4D] bg-white'
                : 'border-transparent text-[#3E6B6B] hover:text-[#004D4D]'
            }`}
          >
            Switch Profile ({savedPatients.length})
          </button>
        </div>

        {/* Content body */}
        <div className="p-5 sm:p-6">
          {/* MODE 1: SIGN IN */}
          {mode === 'sign_in' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="text-center pb-2">
                <h4 className="font-extrabold text-base text-[#004D4D]">Welcome Back to DentCare</h4>
                <p className="text-xs text-[#3E6B6B] mt-0.5">
                  Sign in to view your dental records, cleanings, and tooth map.
                </p>
              </div>

              {signInError && (
                <div className="p-3 bg-red-50 border border-[#FF6F61] rounded-xl text-xs text-[#004D4D] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#FF6F61] shrink-0" />
                  <span>{signInError}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Email or Patient ID
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#3E6B6B] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={signInEmail}
                      onChange={e => setSignInEmail(e.target.value)}
                      placeholder="e.g. ali.raza@example.com or PT-88201"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    4-Digit Security PIN
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#3E6B6B] absolute left-3 top-3" />
                    <input
                      type="password"
                      maxLength={6}
                      value={signInPin}
                      onChange={e => setSignInPin(e.target.value)}
                      placeholder="Enter 4-digit PIN (Default: 1234)"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden font-mono tracking-widest"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#008080] hover:bg-[#004D4D] text-white font-bold py-2.5 rounded-xl text-xs shadow-xs transition-colors cursor-pointer min-h-[44px]"
              >
                Sign In to Patient Portal
              </button>

              {/* 1-Click Demo Patient Quick Login */}
              <div className="pt-3 border-t border-[#E6F2F2]">
                <span className="block text-[11px] font-bold text-[#3E6B6B] mb-2 text-center uppercase tracking-wider">
                  Or 1-Tap Demo Patient Login:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoSignIn(patient)}
                    className="p-2.5 bg-[#F8FAFA] hover:bg-[#E6F2F2] border border-[#C9DADA] hover:border-[#008080] rounded-xl text-left cursor-pointer transition-all"
                  >
                    <div className="font-bold text-xs text-[#004D4D] truncate">{patient.name}</div>
                    <div className="text-[10px] text-[#3E6B6B]">Adult · PIN 1234</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoSignIn(savedPatients[1] || patient)}
                    className="p-2.5 bg-[#F8FAFA] hover:bg-[#E6F2F2] border border-[#C9DADA] hover:border-[#008080] rounded-xl text-left cursor-pointer transition-all"
                  >
                    <div className="font-bold text-xs text-[#004D4D] truncate">
                      {savedPatients[1]?.name || 'Sara Raza'}
                    </div>
                    <div className="text-[10px] text-[#3E6B6B]">Pediatric · PIN 1234</div>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* MODE 2: REGISTER NEW PATIENT */}
          {mode === 'sign_up' && (
            <form onSubmit={handleSignUp} className="space-y-3.5 max-h-[65vh] overflow-y-auto pr-1">
              <div>
                <h4 className="font-extrabold text-base text-[#004D4D]">New Patient Registration</h4>
                <p className="text-xs text-[#3E6B6B] mt-0.5">
                  Create a HIPAA-compliant dental health profile with automatic local encryption.
                </p>
              </div>

              {signUpError && (
                <div className="p-3 bg-red-50 border border-[#FF6F61] rounded-xl text-xs text-[#004D4D] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#FF6F61] shrink-0" />
                  <span>{signUpError}</span>
                </div>
              )}

              {signUpSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-400 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Account created successfully! Loading your health portal...</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    value={signUpData.name}
                    onChange={e => setSignUpData({ ...signUpData, name: e.target.value })}
                    placeholder="e.g. Zainab Malik"
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={signUpData.email}
                    onChange={e => setSignUpData({ ...signUpData, email: e.target.value })}
                    placeholder="zainab@example.com"
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    value={signUpData.phone}
                    onChange={e => setSignUpData({ ...signUpData, phone: e.target.value })}
                    placeholder="+1 (555) 345-6789"
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={signUpData.dob}
                    onChange={e => setSignUpData({ ...signUpData, dob: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Gender
                  </label>
                  <select
                    value={signUpData.gender}
                    onChange={e => setSignUpData({ ...signUpData, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Dental Insurance Provider
                  </label>
                  <input
                    type="text"
                    value={signUpData.insuranceProvider}
                    onChange={e => setSignUpData({ ...signUpData, insuranceProvider: e.target.value })}
                    placeholder="e.g. Delta Dental, Cigna"
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Policy / Member ID
                  </label>
                  <input
                    type="text"
                    value={signUpData.insurancePolicyNumber}
                    onChange={e => setSignUpData({ ...signUpData, insurancePolicyNumber: e.target.value })}
                    placeholder="POL-DNT-123456"
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Known Medical Allergies (e.g. Penicillin, Latex)
                  </label>
                  <input
                    type="text"
                    value={signUpData.allergies}
                    onChange={e => setSignUpData({ ...signUpData, allergies: e.target.value })}
                    placeholder="Separate multiple with commas (or write No known allergies)"
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#004D4D] mb-1">
                    Preferred 4-Digit Security PIN
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={signUpData.pinCode}
                    onChange={e => setSignUpData({ ...signUpData, pinCode: e.target.value })}
                    placeholder="e.g. 1234"
                    className="w-full px-3 py-2 rounded-xl border border-[#C9DADA] bg-[#F8FAFA] text-xs text-[#0F2A2A] focus:bg-white focus:border-[#008080] outline-hidden font-mono tracking-widest"
                  />
                </div>
              </div>

              {/* HIPAA Consent */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFA] border border-[#C9DADA] cursor-pointer">
                <input
                  type="checkbox"
                  checked={signUpData.hipaaConsent}
                  onChange={e => setSignUpData({ ...signUpData, hipaaConsent: e.target.checked })}
                  className="rounded text-[#008080] focus:ring-[#008080] w-4 h-4 mt-0.5"
                />
                <span className="text-[11px] text-[#3E6B6B] leading-snug">
                  I agree to DentCare HIPAA Privacy Practices (45 CFR § 164.520) and consent to electronic storage and transmission of dental records.
                </span>
              </label>

              <button
                type="submit"
                className="w-full bg-[#008080] hover:bg-[#004D4D] text-white font-bold py-2.5 rounded-xl text-xs shadow-xs transition-colors cursor-pointer min-h-[44px]"
              >
                Register Patient & Open Portal
              </button>
            </form>
          )}

          {/* MODE 3: SWITCH PATIENT / FAMILY MEMBER */}
          {mode === 'switch_patient' && (
            <div className="space-y-4">
              <div className="text-center pb-2">
                <h4 className="font-extrabold text-base text-[#004D4D]">Select Patient Account</h4>
                <p className="text-xs text-[#3E6B6B] mt-0.5">
                  Manage multiple family members or switch profiles easily.
                </p>
              </div>

              <div className="space-y-2">
                {savedPatients.map((p: PatientProfile) => {
                  const isCurrent = p.id === patient.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => {
                        switchPatient(p.id);
                        onClose();
                      }}
                      className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isCurrent
                          ? 'bg-[#E6F2F2] border-[#008080] shadow-xs ring-1 ring-[#008080]'
                          : 'bg-[#F8FAFA] hover:bg-white border-[#C9DADA]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#004D4D] text-white font-bold flex items-center justify-center text-xs">
                          {p.avatarInitials}
                        </div>
                        <div>
                          <div className="font-bold text-xs text-[#004D4D] flex items-center gap-2">
                            <span>{p.name}</span>
                            {isCurrent && (
                              <span className="text-[10px] bg-[#008080] text-white px-2 py-0.2 rounded font-semibold">
                                Active Profile
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#3E6B6B] mt-0.5">
                            ID: <span className="font-mono">{p.id}</span> · DOB: {p.dob}
                          </div>
                          <div className="text-[10px] text-[#008080]">
                            {p.insuranceProvider}
                          </div>
                        </div>
                      </div>

                      <span className="text-xs font-bold text-[#008080] flex items-center gap-1">
                        <span>Select</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  onClick={() => setMode('sign_up')}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-[#008080] text-[#004D4D] hover:bg-[#E6F2F2] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4 text-[#008080]" />
                  <span>Add Family Member</span>
                </button>

                <button
                  onClick={() => {
                    logout();
                    setMode('sign_in');
                  }}
                  className="py-2.5 px-4 rounded-xl border border-[#FF6F61] text-[#004D4D] hover:bg-red-50 text-xs font-bold transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

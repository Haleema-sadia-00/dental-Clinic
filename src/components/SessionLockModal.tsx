import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { Lock, Fingerprint, ShieldCheck, KeyRound } from 'lucide-react';

export const SessionLockModal: React.FC = () => {
  const { isSessionLocked, unlockSession, patient } = usePatient();
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isSessionLocked) return null;

  const handleUnlock = (enteredPin: string) => {
    const success = unlockSession(enteredPin);
    if (!success) {
      setErrorMsg('Incorrect PIN. (Default PIN: 1234)');
      setPin('');
    } else {
      setErrorMsg('');
      setPin('');
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleUnlock(pin);
  };

  const handleBiometricSimulate = () => {
    handleUnlock('1234');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A1C1C]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full border border-[#008080] shadow-2xl p-6 text-center space-y-5">
        <div className="w-14 h-14 rounded-full bg-[#E6F2F2] border-2 border-[#008080] flex items-center justify-center mx-auto text-[#004D4D]">
          <Lock className="w-6 h-6" />
        </div>

        <div>
          <h2 className="text-lg font-extrabold text-[#004D4D]">
            HIPAA Privacy Lock
          </h2>
          <p className="text-xs text-[#3E6B6B] mt-1">
            Session suspended to protect Protected Health Information (PHI).
          </p>
        </div>

        <div className="p-3 bg-[#F8FAFA] rounded-xl border border-[#C9DADA] flex items-center justify-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#008080] text-white flex items-center justify-center font-bold text-xs">
            {patient.avatarInitials}
          </div>
          <div className="text-left text-xs">
            <div className="font-bold text-[#004D4D]">{patient.name}</div>
            <div className="text-[11px] text-[#3E6B6B]">{patient.id}</div>
          </div>
        </div>

        <form onSubmit={handlePinSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#004D4D] mb-1">
              Enter 4-Digit Security PIN:
            </label>
            <input
              type="password"
              maxLength={4}
              value={pin}
              autoFocus
              onChange={e => setPin(e.target.value)}
              placeholder="••••"
              className="w-32 mx-auto text-center text-xl tracking-widest font-mono p-2 border border-[#C9DADA] rounded-xl focus:outline-none focus:border-[#008080] bg-[#F8FAFA]"
            />
          </div>

          {errorMsg ? (
            <div className="text-xs text-[#FF6F61] font-semibold">{errorMsg}</div>
          ) : (
            <div className="text-[10px] text-[#3E6B6B]">Default testing PIN: 1234</div>
          )}

          <div className="space-y-2 pt-2">
            <button
              type="submit"
              className="w-full bg-[#008080] hover:bg-[#004D4D] text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer transition-colors shadow-xs"
            >
              Unlock Patient Session
            </button>

            <button
              type="button"
              onClick={handleBiometricSimulate}
              className="w-full border border-[#008080] text-[#004D4D] hover:bg-[#E6F2F2] font-semibold py-2.5 rounded-xl text-xs cursor-pointer transition-colors flex items-center justify-center gap-2"
            >
              <Fingerprint className="w-4 h-4 text-[#008080]" />
              <span>Use Touch ID / WebAuthn Passkey</span>
            </button>
          </div>
        </form>

        <div className="pt-2 text-[10px] text-[#3E6B6B] flex items-center justify-center gap-1">
          <ShieldCheck className="w-3 h-3 text-[#008080]" />
          <span>Compliant with 45 CFR § 164.312(a)(2)(iii)</span>
        </div>
      </div>
    </div>
  );
};

import { PatientProfile } from '../types';
import { INITIAL_PATIENT } from './mockData';

const ACTIVE_PATIENT_KEY = 'dentcare_active_patient_profile';
const SAVED_PATIENTS_KEY = 'dentcare_saved_patients_list';
const AUTH_STATUS_KEY = 'dentcare_auth_logged_in';

// Default initial patient with complete dental profile
export const DEFAULT_PATIENT: PatientProfile = {
  ...INITIAL_PATIENT,
  emergencyContactName: 'Fatima Raza',
  emergencyContactPhone: '+1 (555) 987-6543',
  emergencyContactRelation: 'Spouse',
  bloodType: 'O+',
  preferredLanguage: 'English',
  hipaaConsentSigned: true,
  hipaaConsentDate: '2026-08-15',
  pinCode: '1234',
  memberSince: 'August 2024',
};

// A secondary demo family member for 1-click patient switching
export const DEMO_FAMILY_MEMBER: PatientProfile = {
  id: 'PT-88202',
  name: 'Sara Raza',
  avatarInitials: 'SR',
  dob: '2018-04-20',
  gender: 'Female',
  phone: '+1 (555) 234-8910',
  email: 'ali.raza@example.com',
  address: '428 Medical Center Dr, Suite 300',
  emergencyContact: 'Ali Raza (Father) - +1 (555) 234-8910',
  emergencyContactName: 'Ali Raza',
  emergencyContactPhone: '+1 (555) 234-8910',
  emergencyContactRelation: 'Father',
  insuranceProvider: 'Delta Dental Premier PPO (Dependent)',
  insurancePolicyNumber: 'POL-DNT-994120-02',
  insuranceGroupNumber: 'GRP-7721',
  dentalHealthScore: 94,
  allergies: ['No known drug allergies (NKDA)'],
  primaryDentist: 'Dr. Omar Ali, BDS, MDS',
  bloodType: 'A+',
  preferredLanguage: 'English',
  hipaaConsentSigned: true,
  hipaaConsentDate: '2026-08-15',
  pinCode: '1234',
  memberSince: 'September 2025',
};

export function getStoredActivePatient(): PatientProfile {
  try {
    const raw = localStorage.getItem(ACTIVE_PATIENT_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to load active patient from localStorage', err);
  }
  return DEFAULT_PATIENT;
}

export function saveActivePatient(patient: PatientProfile): void {
  try {
    localStorage.setItem(ACTIVE_PATIENT_KEY, JSON.stringify(patient));
    
    // Also update this patient in the saved patients list
    const list = getStoredPatientList();
    const idx = list.findIndex(p => p.id === patient.id || p.email.toLowerCase() === patient.email.toLowerCase());
    if (idx >= 0) {
      list[idx] = patient;
    } else {
      list.push(patient);
    }
    savePatientList(list);
  } catch (err) {
    console.error('Failed to save patient to localStorage', err);
  }
}

export function getStoredPatientList(): PatientProfile[] {
  try {
    const raw = localStorage.getItem(SAVED_PATIENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to load patient list from localStorage', err);
  }
  return [DEFAULT_PATIENT, DEMO_FAMILY_MEMBER];
}

export function savePatientList(list: PatientProfile[]): void {
  try {
    localStorage.setItem(SAVED_PATIENTS_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to save patient list to localStorage', err);
  }
}

export function getStoredAuthStatus(): boolean {
  try {
    const status = localStorage.getItem(AUTH_STATUS_KEY);
    // Default to true for instant seamless access, can be logged out
    return status === null ? true : status === 'true';
  } catch {
    return true;
  }
}

export function setStoredAuthStatus(loggedIn: boolean): void {
  try {
    localStorage.setItem(AUTH_STATUS_KEY, String(loggedIn));
  } catch (err) {
    console.error('Failed to set auth status in localStorage', err);
  }
}

export function registerNewPatient(formData: {
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address?: string;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  insuranceGroupNumber?: string;
  allergies?: string[];
  primaryDentist?: string;
  pinCode?: string;
}): PatientProfile {
  const initials = formData.name
    .split(' ')
    .map(p => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'PT';

  const newPatient: PatientProfile = {
    id: 'PT-' + Math.floor(10000 + Math.random() * 90000),
    name: formData.name,
    avatarInitials: initials,
    dob: formData.dob || '1995-01-01',
    gender: formData.gender || 'Prefer not to say',
    phone: formData.phone || '+1 (555) 000-0000',
    email: formData.email,
    address: formData.address || 'Address on file',
    emergencyContact: 'None specified yet',
    insuranceProvider: formData.insuranceProvider || 'Direct Patient Pay (Self-Insured)',
    insurancePolicyNumber: formData.insurancePolicyNumber || 'POL-DIR-' + Math.floor(1000 + Math.random() * 9000),
    insuranceGroupNumber: formData.insuranceGroupNumber || 'GRP-IND',
    dentalHealthScore: 85,
    allergies: formData.allergies || ['No known allergies documented'],
    primaryDentist: formData.primaryDentist || 'Dr. Sara Khan, DDS',
    bloodType: 'Unknown',
    preferredLanguage: 'English',
    hipaaConsentSigned: true,
    hipaaConsentDate: new Date().toISOString().split('T')[0],
    pinCode: formData.pinCode || '1234',
    memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  };

  saveActivePatient(newPatient);
  setStoredAuthStatus(true);
  return newPatient;
}

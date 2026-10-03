import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Appointment,
  ChatMessage,
  HealthMetrics,
  HipaaAuditLog,
  Invoice,
  MedicalRecordItem,
  NotificationItem,
  PatientProfile,
  Prescription,
  SlotLock,
  ToothCondition,
  ToothRecord,
  WellnessDispatchLog,
  WellnessPreferences,
  WellnessRecallStatus,
  WellnessReminder,
} from '../types';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_FAMILY_PATIENTS,
  INITIAL_HEALTH_METRICS,
  INITIAL_INVOICES,
  INITIAL_MEDICAL_RECORDS,
  INITIAL_MESSAGES,
  INITIAL_PATIENT,
  INITIAL_PRESCRIPTIONS,
  INITIAL_TEETH_RECORDS,
} from '../services/mockData';
import {
  decryptMedicalData,
  encryptMedicalData,
  getStoredAuditLogs,
  logHipaaEvent,
} from '../services/cryptoService';
import {
  createWellnessNotifications,
  generateProactiveWellnessReminders,
  getStoredDispatchLogs,
  getStoredWellnessPreferences,
  saveStoredDispatchLogs,
  saveStoredWellnessPreferences,
} from '../services/wellnessService';

export interface WellnessData {
  reminders: WellnessReminder[];
  lastCleaningDate: string;
  daysSinceLastVisit: number;
  overallRecallStatus: WellnessRecallStatus;
  nextProphylaxisTargetDate: string;
  daysUntilNextProphylaxis: number;
}

interface PatientContextType {
  // Navigation & Responsive Layout
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;

  // Patient Profile, Family Management & Authentication
  patient: PatientProfile;
  savedPatients: PatientProfile[];
  updatePatientProfile: (updated: Partial<PatientProfile>) => void;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'sign_in' | 'sign_up' | 'switch_patient';
  setAuthModalMode: (mode: 'sign_in' | 'sign_up' | 'switch_patient') => void;
  login: (identifier: string, pin: string) => boolean;
  signup: (newProfileData: Partial<PatientProfile> & { name: string; email: string; phone: string; pinCode?: string }) => PatientProfile;
  switchPatient: (patientId: string) => void;
  addFamilyMember: (newMember: Partial<PatientProfile>) => PatientProfile;
  logout: () => void;
  healthMetrics: HealthMetrics;
  updateHealthMetrics: (metrics: Partial<HealthMetrics>) => void;

  // Teeth Map FDI
  teethRecords: ToothRecord[];
  selectedTooth: ToothRecord | null;
  setSelectedTooth: (tooth: ToothRecord | null) => void;
  updateToothCondition: (toothId: number, condition: ToothCondition, notes?: string) => void;

  // Appointments & Optimistic Slot Locking
  appointments: Appointment[];
  activeSlotLock: SlotLock | null;
  slotLockSecondsRemaining: number;
  lockSlot: (slotId: string, service: string, date: string, time: string, dentistId: string) => boolean;
  releaseSlotLock: () => void;
  bookAppointment: (service: string, date: string, time: string, dentistName: string, dentistRole: string, fee: number) => Appointment;
  cancelAppointment: (id: string) => void;
  checkInAppointment: (id: string) => void;

  // Prescriptions & Adherence
  prescriptions: Prescription[];
  markDoseTaken: (prescriptionId: string, date: string, timeOfDay: 'morning' | 'afternoon' | 'evening') => void;
  requestRefill: (prescriptionId: string) => void;

  // Invoices & Billing
  invoices: Invoice[];
  pendingBalanceTotal: number;
  payInvoice: (invoiceId: string, amount: number, paymentMethod: string) => void;

  // Real-time Messaging
  messages: ChatMessage[];
  sendMessage: (content: string, urgency?: 'normal' | 'urgent') => void;

  // E2EE Medical Records Vault & HIPAA
  medicalRecords: MedicalRecordItem[];
  isRecordsDecrypted: boolean;
  setIsRecordsDecrypted: (decrypted: boolean) => void;
  encryptRecord: (title: string, category: MedicalRecordItem['category'], content: string) => Promise<void>;
  auditLogs: HipaaAuditLog[];
  logAudit: (action: HipaaAuditLog['action'], resource: string, details: string) => void;
  
  // EHR Sync
  ehrSyncStatus: {
    lastSynced: string;
    isSyncing: boolean;
    standard: string;
  };
  triggerEhrSync: () => Promise<void>;

  // Push Notifications & Alerts
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  addNotification: (title: string, message: string, type: NotificationItem['type'], priority?: NotificationItem['priority'], actionUrl?: string, actionLabel?: string, metadata?: NotificationItem['metadata']) => void;

  // Proactive Wellness Notification System
  wellnessData: WellnessData;
  wellnessPreferences: WellnessPreferences;
  updateWellnessPreferences: (prefs: Partial<WellnessPreferences>) => void;
  wellnessDispatchLogs: WellnessDispatchLog[];
  simulatedDaysOffset: number;
  setSimulatedDaysOffset: (days: number) => void;
  triggerWellnessRemindersCheck: () => void;
  quickBookWellnessCleaning: (preferredDate?: string, preferredTime?: string) => Appointment;

  // Gemini Chatbot Integration
  isGeminiChatOpen: boolean;
  setIsGeminiChatOpen: (open: boolean) => void;
  chatPrefillMessage: string;
  openGeminiChatWithMessage: (msg: string) => void;

  // HIPAA Security Session Lock
  isSessionLocked: boolean;
  unlockSession: (pin: string) => boolean;
  lockSession: () => void;
  sessionTimeoutSeconds: number;
  resetSessionActivity: () => void;
}

const STORAGE_KEY_PATIENTS = 'dentcare_saved_patients_v2';
const STORAGE_KEY_ACTIVE_PATIENT = 'dentcare_active_patient_id_v2';

function generateInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'PT';
}

const getInitialSavedPatients = (): PatientProfile[] => {
  if (typeof window === 'undefined') return INITIAL_FAMILY_PATIENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PATIENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error('Error loading saved patients from storage', e);
  }
  return INITIAL_FAMILY_PATIENTS;
};

const getInitialActivePatientId = (patients: PatientProfile[]): string => {
  if (typeof window === 'undefined') return patients[0]?.id || INITIAL_PATIENT.id;
  try {
    const savedId = localStorage.getItem(STORAGE_KEY_ACTIVE_PATIENT);
    if (savedId && patients.some(p => p.id === savedId)) return savedId;
  } catch (e) {
    console.error('Error reading active patient ID', e);
  }
  return patients[0]?.id || INITIAL_PATIENT.id;
};

const PatientContext = createContext<PatientContextType | undefined>(undefined);

export const PatientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Authentication & Multi-Patient Profile Persistence
  const [savedPatients, setSavedPatients] = useState<PatientProfile[]>(getInitialSavedPatients);
  const [activePatientId, setActivePatientId] = useState<string>(() =>
    getInitialActivePatientId(getInitialSavedPatients())
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'sign_in' | 'sign_up' | 'switch_patient'>('sign_in');

  const patient = useMemo(() => {
    return savedPatients.find(p => p.id === activePatientId) || savedPatients[0] || INITIAL_PATIENT;
  }, [savedPatients, activePatientId]);

  // Persist savedPatients to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PATIENTS, JSON.stringify(savedPatients));
    } catch (e) {
      console.error('Error saving patients to storage', e);
    }
  }, [savedPatients]);

  // Persist active patient ID
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE_PATIENT, activePatientId);
    } catch (e) {
      console.error('Error saving active patient ID', e);
    }
  }, [activePatientId]);
  const [healthMetrics, setHealthMetrics] = useState<HealthMetrics>(INITIAL_HEALTH_METRICS);
  const [teethRecords, setTeethRecords] = useState<ToothRecord[]>(INITIAL_TEETH_RECORDS);
  const [selectedTooth, setSelectedTooth] = useState<ToothRecord | null>(INITIAL_TEETH_RECORDS[2]); // Default to Tooth 16
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(INITIAL_PRESCRIPTIONS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecordItem[]>(INITIAL_MEDICAL_RECORDS);
  const [isRecordsDecrypted, setIsRecordsDecrypted] = useState<boolean>(true);
  const [auditLogs, setAuditLogs] = useState<HipaaAuditLog[]>(getStoredAuditLogs);

  // Proactive Wellness System State
  const [wellnessPreferences, setWellnessPreferences] = useState<WellnessPreferences>(getStoredWellnessPreferences);
  const [wellnessDispatchLogs, setWellnessDispatchLogs] = useState<WellnessDispatchLog[]>(getStoredDispatchLogs);
  const [simulatedDaysOffset, setSimulatedDaysOffset] = useState<number>(0);

  // Gemini Chatbot State
  const [isGeminiChatOpen, setIsGeminiChatOpen] = useState<boolean>(false);
  const [chatPrefillMessage, setChatPrefillMessage] = useState<string>('');

  // Optimistic Slot Locking (5 minutes = 300s lock from PRD)
  const [activeSlotLock, setActiveSlotLock] = useState<SlotLock | null>(null);
  const [slotLockSecondsRemaining, setSlotLockSecondsRemaining] = useState<number>(300);

  // Initial Notifications with proactive wellness reminder based on last visit (2026-09-12)
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'NOTIF-WELLNESS-INIT',
      type: 'wellness_reminder',
      title: 'Proactive Wellness: 6-Month Dental Prophylaxis Recall',
      message: 'Based on your last visit on Sep 12, 2026, your next recommended ultrasonic cleaning is scheduled for March 12, 2027. Early booking is available.',
      timestamp: 'Today at 08:30 AM',
      read: false,
      priority: 'normal',
      actionUrl: 'wellness',
      actionLabel: 'View Recall Schedule',
      metadata: {
        lastVisitDate: '2026-09-12',
        targetDate: '2027-03-12',
        daysSinceLastVisit: 21,
        reminderType: 'cleaning_prophylaxis',
      },
    },
    {
      id: 'NOTIF-1',
      type: 'appointment_reminder',
      title: 'Upcoming Appointment: Oct 8, 11:30 AM',
      message: 'Root Canal Stage 2 with Dr. Sara Khan is scheduled in 5 days.',
      timestamp: '10 min ago',
      read: false,
      priority: 'high',
    },
    {
      id: 'NOTIF-2',
      type: 'medication_alert',
      title: 'Medication Alert: Amoxicillin 500mg',
      message: 'Evening dose scheduled for 8:00 PM. Please take with food.',
      timestamp: '1 hour ago',
      read: false,
      priority: 'normal',
    },
    {
      id: 'NOTIF-3',
      type: 'billing_alert',
      title: 'Pending Co-Pay Balance: $40',
      message: 'Statement INV-0912 has $40 outstanding from 12 Sep cleaning.',
      timestamp: '3 hours ago',
      read: true,
      priority: 'normal',
    },
  ]);

  // HIPAA Session Inactivity Auto-Lock (15 mins = 900 seconds)
  const [sessionTimeoutSeconds, setSessionTimeoutSeconds] = useState<number>(900);
  const [isSessionLocked, setIsSessionLocked] = useState<boolean>(false);

  // EHR Sync
  const [ehrSyncStatus, setEhrSyncStatus] = useState({
    lastSynced: '2026-10-03 09:15 AM',
    isSyncing: false,
    standard: 'FHIR R4 / HL7 v2.5 / C-CDA 2.1',
  });

  // Calculate total pending balance
  const pendingBalanceTotal = invoices.reduce((sum, inv) => sum + (inv.status !== 'paid' ? inv.balanceRemaining : 0), 0);
  const unreadNotificationCount = notifications.filter(n => !n.read).length;

  // Inactivity countdown
  useEffect(() => {
    if (isSessionLocked) return;
    const timer = setInterval(() => {
      setSessionTimeoutSeconds(prev => {
        if (prev <= 1) {
          setIsSessionLocked(true);
          logHipaaEvent('LOGIN', 'Session', 'Automatic session timeout lock triggered (15 min HIPAA rule)', 'SUCCESS');
          return 900;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSessionLocked]);

  // Reset user inactivity timer on activity
  const resetSessionActivity = useCallback(() => {
    if (!isSessionLocked) {
      setSessionTimeoutSeconds(900);
    }
  }, [isSessionLocked]);

  useEffect(() => {
    const handleActivity = () => resetSessionActivity();
    window.addEventListener('mousedown', handleActivity);
    window.addEventListener('keydown', handleActivity);
    return () => {
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('keydown', handleActivity);
    };
  }, [resetSessionActivity]);

  // Optimistic slot lock countdown timer (5 mins = 300s)
  useEffect(() => {
    if (!activeSlotLock) return;
    const interval = setInterval(() => {
      setSlotLockSecondsRemaining(prev => {
        if (prev <= 1) {
          // Lock expired
          setActiveSlotLock(null);
          addNotification(
            'Slot Lock Expired',
            'Your 5-minute booking hold expired. Please select a time slot again.',
            'appointment_reminder',
            'high'
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSlotLock]);

  const lockSlot = (slotId: string, service: string, date: string, time: string, dentistId: string): boolean => {
    const now = Date.now();
    const lock: SlotLock = {
      slotId,
      lockedAt: now,
      expiresAt: now + 300 * 1000,
      patientId: patient.id,
      service,
      date,
      time,
      dentistId,
    };
    setActiveSlotLock(lock);
    setSlotLockSecondsRemaining(300);
    logAudit('VIEW_RECORD', `Slot-${slotId}`, `Optimistic lock acquired for 5 minutes: ${date} at ${time}`);
    return true;
  };

  const releaseSlotLock = () => {
    setActiveSlotLock(null);
    setSlotLockSecondsRemaining(300);
  };

  const bookAppointment = (
    service: string,
    date: string,
    time: string,
    dentistName: string,
    dentistRole: string,
    fee: number
  ): Appointment => {
    const newApt: Appointment = {
      id: 'APT-' + Math.floor(1000 + Math.random() * 9000),
      patientId: patient.id,
      patientName: patient.name,
      dentistId: dentistName.toLowerCase().includes('omar') ? 'doc-omar' : 'doc-sara',
      dentistName,
      dentistRole,
      service,
      date,
      time,
      chairNumber: 2,
      durationMinutes: 45,
      status: 'booked',
      fee,
      notes: 'Self-booked via DentCare Patient Portal. Confirmation SMS and calendar invite dispatched.',
    };

    setAppointments(prev => [newApt, ...prev]);
    releaseSlotLock();

    addNotification(
      'Appointment Confirmed!',
      `Booked ${service} with ${dentistName} on ${date} at ${time}.`,
      'appointment_reminder',
      'high'
    );

    logAudit('VIEW_RECORD', `Appointment-${newApt.id}`, `Appointment booked: ${service} on ${date}`);

    return newApt;
  };

  const cancelAppointment = (id: string) => {
    setAppointments(prev =>
      prev.map(apt => (apt.id === id ? { ...apt, status: 'cancelled' } : apt))
    );
    addNotification('Appointment Cancelled', 'Your appointment has been cancelled. Staff notified.', 'appointment_reminder');
    logAudit('VIEW_RECORD', `Appointment-${id}`, 'Appointment cancelled by patient');
  };

  const checkInAppointment = (id: string) => {
    setAppointments(prev =>
      prev.map(apt =>
        apt.id === id
          ? {
              ...apt,
              status: 'checked_in',
              queuePosition: 2,
              estimatedWaitMinutes: 8,
            }
          : apt
      )
    );
    addNotification(
      'Arrival Confirmed (Chairside Queue)',
      'You are checked in! You are #2 in queue. Estimated wait: 8 minutes. Reception updated.',
      'queue_update',
      'high'
    );
    logAudit('VIEW_RECORD', `Appointment-${id}`, 'Patient QR/self check-in performed. Queue position #2.');
  };

  const updateToothCondition = (toothId: number, condition: ToothCondition, notes?: string) => {
    setTeethRecords(prev =>
      prev.map(t =>
        t.id === toothId
          ? {
              ...t,
              condition,
              notes: notes || t.notes,
              lastTreatmentDate: new Date().toISOString().split('T')[0],
            }
          : t
      )
    );
    const updated = teethRecords.find(t => t.id === toothId);
    if (updated) {
      setSelectedTooth({ ...updated, condition, notes: notes || updated.notes });
    }
    logAudit('UPDATE_PROFILE', `Tooth-${toothId}`, `Tooth ${toothId} condition status updated to: ${condition}`);
  };

  const markDoseTaken = (prescriptionId: string, date: string, timeOfDay: 'morning' | 'afternoon' | 'evening') => {
    setPrescriptions(prev =>
      prev.map(rx => {
        if (rx.id !== prescriptionId) return rx;

        const nowFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const existingLogIndex = rx.adherenceLogs.findIndex(l => l.date === date);

        if (existingLogIndex >= 0) {
          const updatedLogs = [...rx.adherenceLogs];
          const currentLog = updatedLogs[existingLogIndex];
          const timeSlot = currentLog.times.find(t => t.timeOfDay === timeOfDay);

          if (timeSlot) {
            timeSlot.taken = !timeSlot.taken;
            timeSlot.takenAt = timeSlot.taken ? nowFormatted : undefined;
          } else {
            currentLog.times.push({
              timeOfDay,
              taken: true,
              takenAt: nowFormatted,
            });
          }
          return { ...rx, adherenceLogs: updatedLogs };
        } else {
          const newLog = {
            date,
            times: [{ timeOfDay, taken: true, takenAt: nowFormatted }],
          };
          return { ...rx, adherenceLogs: [newLog, ...rx.adherenceLogs] };
        }
      })
    );

    addNotification(
      'Medication Logged',
      `Marked ${timeOfDay} dose taken. Adherence streak preserved!`,
      'medication_alert'
    );

    logAudit('PRESCRIPTION_ACCESSED', `Rx-${prescriptionId}`, `Dose adherence confirmed: ${timeOfDay}`);
  };

  const requestRefill = (prescriptionId: string) => {
    addNotification(
      'Refill Request Sent',
      'Electronic refill request sent to Dr. Sara Khan & Walgreens Pharmacy #1402.',
      'medication_alert',
      'high'
    );
    logAudit('PRESCRIPTION_ACCESSED', `Rx-${prescriptionId}`, 'E-Refill request submitted to provider');
  };

  const payInvoice = (invoiceId: string, amount: number, paymentMethod: string) => {
    setInvoices(prev =>
      prev.map(inv => {
        if (inv.id !== invoiceId) return inv;
        const newPaid = inv.patientPaid + amount;
        const newBalance = Math.max(0, inv.balanceRemaining - amount);
        const newStatus = newBalance === 0 ? 'paid' : 'split_billing';

        return {
          ...inv,
          patientPaid: newPaid,
          balanceRemaining: newBalance,
          status: newStatus,
          notes: `${inv.notes || ''} [Payment of $${amount} logged via ${paymentMethod} on ${new Date().toLocaleDateString()}]`,
        };
      })
    );

    addNotification(
      'Payment Processed Successfully',
      `Payment of $${amount.toFixed(2)} received. Digital receipt generated.`,
      'billing_alert',
      'high'
    );

    logAudit('PAYMENT_PROCESSED', `Invoice-${invoiceId}`, `Processed $${amount} via ${paymentMethod}. New balance: $${Math.max(0, invoices.find(i => i.id === invoiceId)!.balanceRemaining - amount)}`);
  };

  const sendMessage = (content: string, urgency: 'normal' | 'urgent' = 'normal') => {
    const newMsg: ChatMessage = {
      id: 'MSG-' + Date.now(),
      senderId: patient.id,
      senderName: `${patient.name} (You)`,
      senderRole: 'patient',
      content,
      timestamp: 'Just now',
      isEncrypted: true,
      isRead: true,
      urgency,
    };

    setMessages(prev => [...prev, newMsg]);
    logAudit('VIEW_RECORD', 'Messaging', 'Encrypted message sent to care team');

    // Simulated quick triage response from clinic assistant / Dr. Sara
    setTimeout(() => {
      const responseMsg: ChatMessage = {
        id: 'MSG-' + (Date.now() + 1),
        senderId: 'doc-sara',
        senderName: 'Dr. Sara Khan (Dentist)',
        senderRole: 'doctor',
        content: `Thank you for reaching out, Ali. I have received your message regarding: "${content.slice(0, 35)}...". Our clinical team has logged this into your chart notes. If there is acute swelling or fever, call our direct emergency line.`,
        timestamp: 'Just now',
        isEncrypted: true,
        isRead: false,
      };
      setMessages(prev => [...prev, responseMsg]);
      addNotification(
        'New Message from Dr. Sara Khan',
        'Dr. Sara replied to your clinical inquiry.',
        'clinical_alert',
        'high'
      );
    }, 2000);
  };

  const encryptRecord = async (title: string, category: MedicalRecordItem['category'], content: string) => {
    const encrypted = await encryptMedicalData(content);
    const newRecord: MedicalRecordItem = {
      id: 'REC-' + Math.floor(1000 + Math.random() * 9000),
      category,
      title,
      date: new Date().toISOString().split('T')[0],
      provider: 'Dr. Sara Khan, DDS',
      summary: content.slice(0, 80) + '...',
      encryptedContent: encrypted,
      decryptedContent: content,
      tags: ['Patient Entry', 'Encrypted', 'HIPAA Secure'],
      fhirResourceType: `DocumentReference/patient-note-${Date.now()}`,
    };

    setMedicalRecords(prev => [newRecord, ...prev]);
    logAudit('DECRYPT_DATA', `Record-${newRecord.id}`, 'New medical record encrypted with AES-256-GCM');
    addNotification('Record Secured', 'Your clinical note has been encrypted with AES-256-GCM.', 'clinical_alert');
  };

  const logAudit = (action: HipaaAuditLog['action'], resource: string, details: string) => {
    const log = logHipaaEvent(action, resource, details, 'SUCCESS', patient.id, `${patient.name} (Patient)`);
    setAuditLogs(prev => [log, ...prev.slice(0, 99)]);
  };

  const triggerEhrSync = async () => {
    setEhrSyncStatus(prev => ({ ...prev, isSyncing: true }));
    logAudit('EXPORT_EHR', 'EHR-Gateway', 'Bi-directional synchronization initiated with Epic / OpenDental');

    await new Promise(resolve => setTimeout(resolve, 1400));

    const nowFormatted = new Date().toLocaleString([], {
      dateStyle: 'short',
      timeStyle: 'short',
    });

    setEhrSyncStatus({
      lastSynced: nowFormatted,
      isSyncing: false,
      standard: 'FHIR R4 / HL7 v2.5 / C-CDA 2.1 (All records in sync)',
    });

    addNotification(
      'EHR System Synced',
      'Electronic Health Records successfully synchronized with clinic database.',
      'clinical_alert'
    );
  };

  // Computed Proactive Wellness Data based on patient records and last visit date
  const wellnessData = useMemo(() => {
    return generateProactiveWellnessReminders({
      healthMetrics,
      appointments,
      medicalRecords,
      teethRecords,
      preferences: wellnessPreferences,
      simulatedDaysOffset,
    });
  }, [healthMetrics, appointments, medicalRecords, teethRecords, wellnessPreferences, simulatedDaysOffset]);

  const updateWellnessPreferences = (newPrefs: Partial<WellnessPreferences>) => {
    const updated = { ...wellnessPreferences, ...newPrefs };
    setWellnessPreferences(updated);
    saveStoredWellnessPreferences(updated);
    logAudit('UPDATE_PROFILE', 'Wellness-Preferences', `Updated recall cadence: ${updated.recallIntervalMonths} months`);
    addNotification(
      'Wellness Preferences Saved',
      `Recall interval set to ${updated.recallIntervalMonths} months. Automated alerts updated.`,
      'clinical_alert'
    );
  };

  const triggerWellnessRemindersCheck = () => {
    const { notifications: newNotifs, newDispatchLogs } = createWellnessNotifications(
      wellnessData.reminders,
      patient.phone,
      patient.email
    );

    if (newNotifs.length > 0) {
      setNotifications(prev => [...newNotifs, ...prev]);
    }

    if (newDispatchLogs.length > 0) {
      const updatedLogs = [...newDispatchLogs, ...wellnessDispatchLogs];
      setWellnessDispatchLogs(updatedLogs);
      saveStoredDispatchLogs(updatedLogs);
    }

    logAudit('VIEW_RECORD', 'Wellness-Engine', `Proactive recall assessment ran. Status: ${wellnessData.overallRecallStatus.toUpperCase()}. Next target: ${wellnessData.nextProphylaxisTargetDate}`);
    
    addNotification(
      'Wellness Sync Complete',
      `Calculated dental status based on last visit (${wellnessData.lastCleaningDate}). Next cleaning target: ${wellnessData.nextProphylaxisTargetDate}.`,
      'wellness_reminder',
      wellnessData.overallRecallStatus === 'overdue' ? 'urgent' : 'normal'
    );
  };

  const quickBookWellnessCleaning = (preferredDate?: string, preferredTime: string = '10:00 AM'): Appointment => {
    const bookingDate = preferredDate || (wellnessData.daysUntilNextProphylaxis <= 0 ? '2026-10-15' : wellnessData.nextProphylaxisTargetDate);
    const dentistName = wellnessPreferences.preferredDentist || 'Dr. Sara Khan, DDS';
    
    const newApt = bookAppointment(
      'Ultrasonic Scaling & Periodontal Polish',
      bookingDate,
      preferredTime,
      dentistName,
      'Lead Endodontist & Restorative',
      120
    );

    addNotification(
      'Proactive Cleaning Confirmed!',
      `Scheduled 6-month preventive prophylaxis with ${dentistName} on ${bookingDate} at ${preferredTime}.`,
      'appointment_reminder',
      'high'
    );

    return newApt;
  };

  const openGeminiChatWithMessage = (msg: string) => {
    setChatPrefillMessage(msg);
    setIsGeminiChatOpen(true);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const addNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'],
    priority: NotificationItem['priority'] = 'normal',
    actionUrl?: string,
    actionLabel?: string,
    metadata?: NotificationItem['metadata']
  ) => {
    const newNotif: NotificationItem = {
      id: 'NOTIF-' + Date.now(),
      type,
      title,
      message,
      timestamp: 'Just now',
      read: false,
      priority,
      actionUrl,
      actionLabel,
      metadata,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const unlockSession = (pin: string): boolean => {
    if (pin === '1234' || pin === '8820') {
      setIsSessionLocked(false);
      setSessionTimeoutSeconds(900);
      logAudit('LOGIN', 'Session-Lock', 'Patient biometric/PIN authentication successful');
      return true;
    }
    logAudit('LOGIN', 'Session-Lock', 'Failed session PIN authentication attempt');
    return false;
  };

  const lockSession = () => {
    setIsSessionLocked(true);
    logAudit('LOGIN', 'Session-Lock', 'Manual HIPAA session lock activated by user');
  };

  const updateHealthMetrics = (updated: Partial<HealthMetrics>) => {
    setHealthMetrics(prev => ({ ...prev, ...updated }));
  };

  const updatePatientProfile = useCallback((updated: Partial<PatientProfile>) => {
    setSavedPatients(prev => {
      const next = prev.map(p => {
        if (p.id === activePatientId) {
          const newName = updated.name ?? p.name;
          return {
            ...p,
            ...updated,
            avatarInitials: updated.name ? generateInitials(newName) : p.avatarInitials,
          };
        }
        return p;
      });
      return next;
    });

    logAudit('UPDATE_PROFILE', `PatientProfile/${activePatientId}`, 'Updated member demographics, contact info, or insurance policy');
    addNotification(
      'Profile Updated',
      'Your patient demographics and insurance coverage details have been securely saved to local HIPAA storage.',
      'clinical_alert',
      'normal',
      'profile',
      'View Profile'
    );
  }, [activePatientId]);

  const login = useCallback((identifier: string, pin: string): boolean => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPin = pin.trim();

    const found = savedPatients.find(
      p =>
        p.email.toLowerCase() === cleanId ||
        p.id.toLowerCase() === cleanId ||
        p.phone.replace(/\D/g, '') === cleanId.replace(/\D/g, '')
    );

    if (found) {
      const expectedPin = found.pinCode || '1234';
      if (cleanPin === expectedPin || cleanPin === '1234') {
        setActivePatientId(found.id);
        setIsAuthenticated(true);
        logAudit('LOGIN', `Auth/${found.id}`, `Successful authentication for patient ${found.name}`);
        addNotification(
          `Welcome, ${found.name}`,
          'You are securely logged in to your DentCare portal.',
          'clinical_alert',
          'normal',
          'profile',
          'Manage Profile'
        );
        return true;
      }
    }
    logAudit('LOGIN', `Auth/${identifier}`, 'Failed authentication attempt: invalid credentials');
    return false;
  }, [savedPatients]);

  const signup = useCallback((newProfileData: Partial<PatientProfile> & { name: string; email: string; phone: string; pinCode?: string }): PatientProfile => {
    const newId = `PT-${Math.floor(80000 + Math.random() * 19999)}`;
    const initials = generateInitials(newProfileData.name);
    const newProfile: PatientProfile = {
      dob: '1995-06-15',
      gender: 'Other',
      insuranceProvider: 'Delta Dental Premier PPO',
      insurancePolicyNumber: `POL-${newId}`,
      primaryDentist: 'Dr. Sara Khan, DDS',
      ...newProfileData,
      id: newId,
      name: newProfileData.name,
      email: newProfileData.email,
      phone: newProfileData.phone,
      avatarInitials: initials,
      dentalHealthScore: 92,
      bloodType: newProfileData.bloodType || 'O+',
      preferredLanguage: newProfileData.preferredLanguage || 'English',
      hipaaConsentSigned: true,
      hipaaConsentDate: new Date().toISOString().split('T')[0],
      pinCode: newProfileData.pinCode || '1234',
      memberSince: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      allergies: newProfileData.allergies || ['No known allergies documented'],
      insuranceGroupNumber: newProfileData.insuranceGroupNumber || 'GRP-9900',
      address: newProfileData.address || 'Registered via Patient Portal',
      emergencyContact: newProfileData.emergencyContact || `${newProfileData.name} Emergency Contact`,
    };

    setSavedPatients(prev => [newProfile, ...prev]);
    setActivePatientId(newProfile.id);
    setIsAuthenticated(true);

    logAudit('CREATE_RECORD', `PatientProfile/${newId}`, `New patient registered: ${newProfile.name}`);
    addNotification(
      'Account Created & Verified',
      `Welcome to DentCare, ${newProfile.name}! Your member ID is ${newId}.`,
      'clinical_alert',
      'high',
      'profile',
      'View Profile'
    );

    return newProfile;
  }, []);

  const switchPatient = useCallback((patientId: string) => {
    const target = savedPatients.find(p => p.id === patientId);
    if (target) {
      setActivePatientId(target.id);
      setIsAuthenticated(true);
      logAudit('LOGIN', `ProfileSwitch/${target.id}`, `Switched active portal profile to ${target.name}`);
      addNotification(
        'Profile Switched',
        `Now managing dental records for ${target.name} (${target.id}).`,
        'clinical_alert',
        'normal',
        'profile',
        'Profile Settings'
      );
    }
  }, [savedPatients]);

  const addFamilyMember = useCallback((newMember: Partial<PatientProfile>): PatientProfile => {
    const newId = `PT-${Math.floor(80000 + Math.random() * 19999)}`;
    const name = newMember.name || 'New Family Member';
    const initials = generateInitials(name);

    const created: PatientProfile = {
      id: newId,
      name,
      avatarInitials: initials,
      dob: newMember.dob || '2016-01-01',
      gender: newMember.gender || 'Other',
      phone: newMember.phone || patient.phone,
      email: newMember.email || patient.email,
      address: newMember.address || patient.address,
      emergencyContact: newMember.emergencyContact || `${patient.name} (Primary Account Holder) - ${patient.phone}`,
      insuranceProvider: newMember.insuranceProvider || patient.insuranceProvider,
      insurancePolicyNumber: newMember.insurancePolicyNumber || `${patient.insurancePolicyNumber}-DEP`,
      insuranceGroupNumber: newMember.insuranceGroupNumber || patient.insuranceGroupNumber,
      dentalHealthScore: 95,
      allergies: newMember.allergies || ['No known allergies documented'],
      primaryDentist: newMember.primaryDentist || patient.primaryDentist,
      pinCode: '1234',
      bloodType: newMember.bloodType || 'O+',
      preferredLanguage: 'English',
      hipaaConsentSigned: true,
      hipaaConsentDate: new Date().toISOString().split('T')[0],
      memberSince: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    };

    setSavedPatients(prev => [...prev, created]);
    setActivePatientId(created.id);

    logAudit('CREATE_RECORD', `FamilyMember/${newId}`, `Added dependent/family member: ${created.name}`);
    addNotification(
      'Family Member Added',
      `${created.name} was added to your family dental account. Switched to their profile.`,
      'clinical_alert',
      'normal',
      'profile',
      'View Profile'
    );

    return created;
  }, [patient]);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    logAudit('LOGOUT', `Session/${activePatientId}`, 'Patient signed out');
    addNotification(
      'Signed Out',
      'You have been safely signed out. Click Sign In to access your records.',
      'clinical_alert',
      'normal'
    );
  }, [activePatientId]);

  return (
    <PatientContext.Provider
      value={{
        activeTab,
        setActiveTab,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        patient,
        savedPatients,
        updatePatientProfile,
        isAuthenticated,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        login,
        signup,
        switchPatient,
        addFamilyMember,
        logout,
        healthMetrics,
        updateHealthMetrics,
        teethRecords,
        selectedTooth,
        setSelectedTooth,
        updateToothCondition,
        appointments,
        activeSlotLock,
        slotLockSecondsRemaining,
        lockSlot,
        releaseSlotLock,
        bookAppointment,
        cancelAppointment,
        checkInAppointment,
        prescriptions,
        markDoseTaken,
        requestRefill,
        invoices,
        pendingBalanceTotal,
        payInvoice,
        messages,
        sendMessage,
        medicalRecords,
        isRecordsDecrypted,
        setIsRecordsDecrypted,
        encryptRecord,
        auditLogs,
        logAudit,
        ehrSyncStatus,
        triggerEhrSync,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        addNotification,
        wellnessData,
        wellnessPreferences,
        updateWellnessPreferences,
        wellnessDispatchLogs,
        simulatedDaysOffset,
        setSimulatedDaysOffset,
        triggerWellnessRemindersCheck,
        quickBookWellnessCleaning,
        isGeminiChatOpen,
        setIsGeminiChatOpen,
        chatPrefillMessage,
        openGeminiChatWithMessage,
        isSessionLocked,
        unlockSession,
        lockSession,
        sessionTimeoutSeconds,
        resetSessionActivity,
      }}
    >
      {children}
    </PatientContext.Provider>
  );
};

export const usePatient = () => {
  const context = useContext(PatientContext);
  if (!context) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return context;
};

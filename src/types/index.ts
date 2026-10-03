export type ToothCondition = 'healthy' | 'filling' | 'rct' | 'alert';

export interface PatientProfile {
  id: string;
  name: string;
  avatarInitials: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  emergencyContact: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  insuranceGroupNumber: string;
  dentalHealthScore: number;
  allergies: string[];
  primaryDentist: string;
  bloodType?: string;
  preferredLanguage?: string;
  hipaaConsentSigned?: boolean;
  hipaaConsentDate?: string;
  pinCode?: string;
  memberSince?: string;
}

export interface ToothRecord {
  id: number; // FDI number, e.g. 11-18, 21-28, 31-38, 41-48
  name: string;
  condition: ToothCondition;
  surface?: string;
  lastTreatmentDate?: string;
  treatmentName?: string;
  notes?: string;
  dentistName?: string;
  xrayAvailable?: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  dentistId: string;
  dentistName: string;
  dentistRole: string;
  dentistAvatar?: string;
  service: string;
  date: string;
  time: string;
  chairNumber?: number;
  durationMinutes: number;
  status: 'booked' | 'confirmed' | 'checked_in' | 'in_treatment' | 'completed' | 'cancelled' | 'delayed';
  isEmergencySlot?: boolean;
  notes?: string;
  queuePosition?: number;
  estimatedWaitMinutes?: number;
  fee: number;
}

export interface SlotLock {
  slotId: string;
  lockedAt: number; // timestamp
  expiresAt: number; // timestamp
  patientId: string;
  service: string;
  time: string;
  date: string;
  dentistId: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  dentistName: string;
  dentistLicense: string;
  medication: string;
  dosage: string;
  frequency: string;
  instructions: string;
  prescribedDate: string;
  durationDays: number;
  daysRemaining: number;
  refillsRemaining: number;
  status: 'active' | 'completed' | 'discontinued';
  adherenceLogs: {
    date: string; // YYYY-MM-DD
    times: {
      timeOfDay: 'morning' | 'afternoon' | 'evening';
      taken: boolean;
      takenAt?: string;
    }[];
  }[];
  contraindications?: string[];
  pharmacyInfo: {
    name: string;
    phone: string;
    address: string;
  };
}

export interface InvoiceItem {
  description: string;
  toothNumber?: number;
  cdtCode: string;
  cost: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  total: number;
  insuranceCovered: number;
  patientPaid: number;
  balanceRemaining: number;
  status: 'paid' | 'pending_payment' | 'split_billing' | 'insurance_processing';
  notes?: string;
  insuranceClaimStatus?: 'approved' | 'partially_covered' | 'rejected' | 'pending';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'patient' | 'doctor' | 'receptionist';
  content: string;
  timestamp: string;
  isEncrypted: boolean;
  isRead: boolean;
  urgency?: 'normal' | 'urgent';
}

export interface MedicalRecordItem {
  id: string;
  category: 'clinical_note' | 'xray_report' | 'periodontal_chart' | 'treatment_plan' | 'allergy_record';
  title: string;
  date: string;
  provider: string;
  summary: string;
  encryptedContent: string;
  decryptedContent: string;
  tags: string[];
  fhirResourceType: string;
}

export interface HipaaAuditLog {
  id: string;
  timestamp: string;
  action: 'LOGIN' | 'LOGOUT' | 'VIEW_RECORD' | 'DECRYPT_DATA' | 'EXPORT_EHR' | 'UPDATE_PROFILE' | 'CREATE_RECORD' | 'PAYMENT_PROCESSED' | 'PRESCRIPTION_ACCESSED';
  actorId: string;
  actorRole: string;
  targetResource: string;
  ipAddress: string;
  status: 'SUCCESS' | 'WARNING' | 'DENIED';
  details: string;
}

export interface HealthMetrics {
  dentalHealthScore: number; // 0 - 100
  periodontalStatus: 'Healthy' | 'Mild Gingivitis' | 'Moderate Periodontitis';
  plaqueIndex: 'Low (12%)' | 'Moderate' | 'High';
  flossingStreakDays: number;
  lastScalingDate: string;
  nextRecommendedVisit: string;
  activeAllergies: string[];
  bloodPressureRecent?: string;
}

export interface NotificationItem {
  id: string;
  type: 'appointment_reminder' | 'medication_alert' | 'queue_update' | 'billing_alert' | 'clinical_alert' | 'wellness_reminder';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'normal' | 'high' | 'urgent';
  actionUrl?: string;
  actionLabel?: string;
  metadata?: {
    lastVisitDate?: string;
    targetDate?: string;
    daysSinceLastVisit?: number;
    reminderType?: string;
  };
}

export type WellnessRecallStatus = 'up_to_date' | 'due_soon' | 'due_now' | 'overdue' | 'scheduled';

export interface WellnessReminder {
  id: string;
  type: 'cleaning_prophylaxis' | 'oral_exam_checkup' | 'periodontal_recall' | 'tooth_monitoring' | 'floss_hygiene';
  title: string;
  description: string;
  lastVisitDate: string;
  lastProcedureName: string;
  daysSinceLastVisit: number;
  recommendedIntervalDays: number;
  targetDate: string;
  daysRemaining: number;
  status: WellnessRecallStatus;
  priority: 'normal' | 'high' | 'urgent';
  clinicalRationale: string;
  adaGuidelineReference: string;
  suggestedService: string;
  suggestedDentist: string;
  suggestedFee: number;
  actionLabel: string;
}

export interface WellnessPreferences {
  recallIntervalMonths: number; // 3, 4, 6, 12
  advanceNoticeDays: number[]; // e.g. [30, 14, 3, 1]
  channels: {
    inPortal: boolean;
    sms: boolean;
    email: boolean;
  };
  preferredDentist: string;
  preferredTimeOfDay: 'morning' | 'afternoon' | 'any';
  highRiskMonitoring: boolean;
}

export interface WellnessDispatchLog {
  id: string;
  timestamp: string;
  channel: 'in_portal' | 'sms' | 'email';
  recipient: string;
  title: string;
  snippet: string;
  status: 'delivered' | 'pending' | 'opened';
}

export interface ChatMessageTurn {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  modelUsed?: string;
  error?: boolean;
}


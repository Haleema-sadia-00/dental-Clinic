import {
  Appointment,
  HealthMetrics,
  MedicalRecordItem,
  NotificationItem,
  ToothRecord,
  WellnessDispatchLog,
  WellnessPreferences,
  WellnessRecallStatus,
  WellnessReminder,
} from '../types';

export const DEFAULT_WELLNESS_PREFERENCES: WellnessPreferences = {
  recallIntervalMonths: 6,
  advanceNoticeDays: [30, 14, 3, 1],
  channels: {
    inPortal: true,
    sms: true,
    email: true,
  },
  preferredDentist: 'Dr. Sara Khan, DDS',
  preferredTimeOfDay: 'morning',
  highRiskMonitoring: true,
};

const PREFERENCES_STORAGE_KEY = 'dentcare_wellness_preferences';
const DISPATCH_LOGS_STORAGE_KEY = 'dentcare_wellness_dispatch_logs';

export function getStoredWellnessPreferences(): WellnessPreferences {
  try {
    const item = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    return item ? JSON.parse(item) : DEFAULT_WELLNESS_PREFERENCES;
  } catch {
    return DEFAULT_WELLNESS_PREFERENCES;
  }
}

export function saveStoredWellnessPreferences(prefs: WellnessPreferences) {
  try {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save wellness preferences', err);
  }
}

export function getStoredDispatchLogs(): WellnessDispatchLog[] {
  try {
    const item = localStorage.getItem(DISPATCH_LOGS_STORAGE_KEY);
    if (item) return JSON.parse(item);
  } catch {
    // fallback
  }

  // Initial realistic dispatch logs
  return [
    {
      id: 'DISP-001',
      timestamp: '2026-09-13 09:00 AM',
      channel: 'sms',
      recipient: '+1 (555) 234-8910',
      title: 'Post-Cleaning Fluoride Care',
      snippet: 'Thanks for your visit yesterday! Remember to avoid acidic foods for 4 hours to maximize fluoride absorption.',
      status: 'delivered',
    },
    {
      id: 'DISP-002',
      timestamp: '2026-09-13 09:05 AM',
      channel: 'email',
      recipient: 'ali.raza@example.com',
      title: 'Dental Summary & 6-Month Wellness Target',
      snippet: 'Dr. Sara Khan has updated your chart. Your next prophylaxis is targeted for March 12, 2027.',
      status: 'opened',
    },
    {
      id: 'DISP-003',
      timestamp: '2026-09-26 10:00 AM',
      channel: 'in_portal',
      recipient: 'Patient Portal App',
      snippet: '2-Week Hygiene Check: Flossing streak at 14 days. Tooth 47 cold sensitivity monitoring active.',
      title: 'Preventive Care Milestone',
      status: 'delivered',
    },
  ];
}

export function saveStoredDispatchLogs(logs: WellnessDispatchLog[]) {
  try {
    localStorage.setItem(DISPATCH_LOGS_STORAGE_KEY, JSON.stringify(logs.slice(0, 50)));
  } catch (err) {
    console.error('Failed to save dispatch logs', err);
  }
}

/**
 * Computes difference in calendar days between two ISO date strings (YYYY-MM-DD)
 */
export function calculateDaysBetween(fromDateStr: string, toDateStr: string): number {
  const from = new Date(fromDateStr + 'T00:00:00');
  const to = new Date(toDateStr + 'T00:00:00');
  const diffTime = to.getTime() - from.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Adds days to an ISO date string and returns formatted YYYY-MM-DD
 */
export function addDaysToDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/**
 * Analyzes patient records to discover last visit date and generates proactive reminders
 */
export function generateProactiveWellnessReminders(params: {
  healthMetrics: HealthMetrics;
  appointments: Appointment[];
  medicalRecords: MedicalRecordItem[];
  teethRecords: ToothRecord[];
  preferences?: WellnessPreferences;
  simulatedDaysOffset?: number; // Allows testing future milestones (e.g. +120 days, +180 days)
}): {
  reminders: WellnessReminder[];
  lastCleaningDate: string;
  daysSinceLastVisit: number;
  overallRecallStatus: WellnessRecallStatus;
  nextProphylaxisTargetDate: string;
  daysUntilNextProphylaxis: number;
} {
  const {
    healthMetrics,
    appointments,
    medicalRecords,
    teethRecords,
    preferences = DEFAULT_WELLNESS_PREFERENCES,
    simulatedDaysOffset = 0,
  } = params;

  // Base current mock date for DentCare portal
  const baseSystemDateStr = '2026-10-03';
  const effectiveCurrentDate = addDaysToDate(baseSystemDateStr, simulatedDaysOffset);

  // 1. Locate the latest Dental Cleaning / Prophylaxis visit date from records
  let lastCleaningDate = healthMetrics.lastScalingDate || '2026-09-12';
  let lastProcedureName = 'Ultrasonic Scaling & Periodontal Polish';

  // Check completed appointments
  const completedCleaningApts = appointments
    .filter(a => a.status === 'completed' && (
      a.service.toLowerCase().includes('scaling') ||
      a.service.toLowerCase().includes('cleaning') ||
      a.service.toLowerCase().includes('prophylaxis')
    ))
    .sort((a, b) => b.date.localeCompare(a.date));

  if (completedCleaningApts.length > 0 && completedCleaningApts[0].date > lastCleaningDate) {
    lastCleaningDate = completedCleaningApts[0].date;
    lastProcedureName = completedCleaningApts[0].service;
  }

  // Days elapsed since that last recorded visit
  const daysSinceLastVisit = calculateDaysBetween(lastCleaningDate, effectiveCurrentDate);

  // Interval in days based on preferences (e.g. 6 months = 182 days; 3 months = 91 days)
  const recallIntervalDays = Math.round(preferences.recallIntervalMonths * 30.4375);
  const nextProphylaxisTargetDate = addDaysToDate(lastCleaningDate, recallIntervalDays);
  const daysUntilNextProphylaxis = calculateDaysBetween(effectiveCurrentDate, nextProphylaxisTargetDate);

  // Determine overall status
  let overallRecallStatus: WellnessRecallStatus = 'up_to_date';
  if (daysUntilNextProphylaxis < 0) {
    overallRecallStatus = 'overdue';
  } else if (daysUntilNextProphylaxis <= 14) {
    overallRecallStatus = 'due_now';
  } else if (daysUntilNextProphylaxis <= 45) {
    overallRecallStatus = 'due_soon';
  }

  // Check if an upcoming cleaning appointment is already booked in the future
  const upcomingCleaningBooked = appointments.some(
    a => (a.status === 'confirmed' || a.status === 'booked') &&
      (a.service.toLowerCase().includes('scaling') || a.service.toLowerCase().includes('cleaning')) &&
      a.date >= effectiveCurrentDate
  );

  if (upcomingCleaningBooked && overallRecallStatus !== 'overdue') {
    overallRecallStatus = 'scheduled';
  }

  const reminders: WellnessReminder[] = [];

  // Reminder 1: Primary Dental Check-up & Prophylaxis Cleaning
  let cleaningTitle = '6-Month Dental Prophylaxis & Examination';
  let cleaningDesc = `Your last ultrasonic cleaning was on ${lastCleaningDate}. Routine 6-month cleaning removes calcified tartar and prevents periodontal pockets.`;
  let cleaningPriority: 'normal' | 'high' | 'urgent' = 'normal';

  if (overallRecallStatus === 'overdue') {
    cleaningTitle = 'OVERDUE: Preventive Dental Cleaning & Clinical Check-up';
    cleaningDesc = `It has been ${daysSinceLastVisit} days (${Math.floor(daysSinceLastVisit / 30)} months) since your last cleaning on ${lastCleaningDate}. Plaque has likely hardened into calculus. Schedule today to protect your gums.`;
    cleaningPriority = 'urgent';
  } else if (overallRecallStatus === 'due_now') {
    cleaningTitle = 'DUE NOW: Routine Dental Cleaning & Periodic Check-up';
    cleaningDesc = `Your 6-month recall is due within the next ${Math.max(1, daysUntilNextProphylaxis)} days (Target: ${nextProphylaxisTargetDate}). Select your preferred operatory chair.`;
    cleaningPriority = 'high';
  } else if (overallRecallStatus === 'due_soon') {
    cleaningTitle = 'UPCOMING: Dental Cleaning & Check-up Recall (Due in ~1 Month)';
    cleaningDesc = `Your 6-month cleaning cycle approaches on ${nextProphylaxisTargetDate} (${daysUntilNextProphylaxis} days remaining). Reserve your slot early to get your preferred morning chair.`;
    cleaningPriority = 'normal';
  } else if (overallRecallStatus === 'scheduled') {
    cleaningTitle = 'Preventive Cleaning Booked';
    cleaningDesc = `Great job staying proactive! Your preventive visit is booked on our clinic calendar.`;
    cleaningPriority = 'normal';
  }

  reminders.push({
    id: 'REM-PROPHY-01',
    type: 'cleaning_prophylaxis',
    title: cleaningTitle,
    description: cleaningDesc,
    lastVisitDate: lastCleaningDate,
    lastProcedureName,
    daysSinceLastVisit,
    recommendedIntervalDays: recallIntervalDays,
    targetDate: nextProphylaxisTargetDate,
    daysRemaining: daysUntilNextProphylaxis,
    status: overallRecallStatus,
    priority: cleaningPriority,
    clinicalRationale:
      'Supragingival and subgingival calculus cannot be removed by manual or electric toothbrushes. Bi-annual ultrasonic scaling prevents progressive bone loss and gingival recession.',
    adaGuidelineReference: 'ADA Clinical Practice Guideline on Preventive Oral Care & Recall Cadence (CDT Code D1110)',
    suggestedService: 'Ultrasonic Scaling & Periodontal Polish',
    suggestedDentist: preferences.preferredDentist || 'Dr. Sara Khan, DDS',
    suggestedFee: 120,
    actionLabel: overallRecallStatus === 'scheduled' ? 'View Booked Visit' : 'Book Dental Cleaning',
  });

  // Reminder 2: Periodic Diagnostic Oral Evaluation & Bitewing Radiographs
  const bitewingTargetDate = addDaysToDate(lastCleaningDate, recallIntervalDays);
  const bitewingsDaysRemaining = calculateDaysBetween(effectiveCurrentDate, bitewingTargetDate);
  const bitewingStatus: WellnessRecallStatus =
    bitewingsDaysRemaining < 0
      ? 'overdue'
      : bitewingsDaysRemaining <= 14
      ? 'due_now'
      : bitewingsDaysRemaining <= 45
      ? 'due_soon'
      : 'up_to_date';

  reminders.push({
    id: 'REM-EXAM-02',
    type: 'oral_exam_checkup',
    title: 'Periodic Comprehensive Oral Evaluation',
    description:
      'Includes dental caries inspection, soft tissue oral cancer screening, and updated low-dose digital bitewings to check interproximal enamel between molars.',
    lastVisitDate: lastCleaningDate,
    lastProcedureName: 'Comprehensive Oral Evaluation',
    daysSinceLastVisit,
    recommendedIntervalDays: recallIntervalDays,
    targetDate: bitewingTargetDate,
    daysRemaining: bitewingsDaysRemaining,
    status: bitewingStatus,
    priority: bitewingStatus === 'overdue' ? 'high' : 'normal',
    clinicalRationale:
      'Periodic evaluations identify micro-cavities beneath enamel before pulpitis occurs. Soft tissue inspection screens for precancerous lesions and tongue/mucosal pathology.',
    adaGuidelineReference: 'ADA Diagnostic Radiograph & Periodic Exam Frequency Schedule (CDT Code D0120 & D0274)',
    suggestedService: 'Routine Oral Exam & X-Rays',
    suggestedDentist: 'Dr. Sara Khan, DDS',
    suggestedFee: 60,
    actionLabel: 'Schedule Oral Exam',
  });

  // Reminder 3: Specific Tooth Monitoring (Tooth 47 Cold Sensitivity Watch)
  const tooth47 = teethRecords.find(t => t.id === 47);
  if (tooth47 && tooth47.condition === 'alert') {
    const tooth47TargetDate = '2026-10-12'; // 30-day follow-up from Sep 12 visit
    const tooth47DaysRemaining = calculateDaysBetween(effectiveCurrentDate, tooth47TargetDate);

    reminders.push({
      id: 'REM-TOOTH47-03',
      type: 'tooth_monitoring',
      title: 'Tooth 47 Enamel Microfracture Watch',
      description:
        'During your Sep 12 visit, Dr. Sara Khan noted cold sensitivity and an enamel microfracture on Lower Right 2nd Molar (47). If pain occurs with iced drinks or sweets, report to clinic.',
      lastVisitDate: '2026-09-12',
      lastProcedureName: 'Clinical Sensitivity Assessment (Tooth 47)',
      daysSinceLastVisit,
      recommendedIntervalDays: 30,
      targetDate: tooth47TargetDate,
      daysRemaining: tooth47DaysRemaining,
      status: tooth47DaysRemaining < 0 ? 'due_now' : 'due_soon',
      priority: 'high',
      clinicalRationale:
        'Enamel microfractures can propagate under occlusal mastication forces, leading to cracked tooth syndrome. Early diagnosis allows resin sealing before structural cusp fracture.',
      adaGuidelineReference: 'AAE & ADA Guidelines on Cracked Tooth Syndrome Surveillance',
      suggestedService: 'Targeted Tooth 47 Evaluation',
      suggestedDentist: 'Dr. Sara Khan, DDS',
      suggestedFee: 45,
      actionLabel: 'Consult on Tooth 47',
    });
  }

  // Reminder 4: Preventive Home Care & Flossing Reinforcement
  reminders.push({
    id: 'REM-HYGIENE-04',
    type: 'floss_hygiene',
    title: 'Daily Interdental Flossing & Plaque Defense',
    description: `You are on an active ${healthMetrics.flossingStreakDays}-day streak with low plaque index (${healthMetrics.plaqueIndex}). Keep using dental floss or water flosser nightly before sleep.`,
    lastVisitDate: lastCleaningDate,
    lastProcedureName: 'Oral Hygiene Instruction (OHI)',
    daysSinceLastVisit,
    recommendedIntervalDays: 1,
    targetDate: effectiveCurrentDate,
    daysRemaining: 0,
    status: 'up_to_date',
    priority: 'normal',
    clinicalRationale:
      'Toothbrushes clean only 60% of tooth surfaces. Interdental plaque stagnation is the leading initiator of interproximal decay and gingival bleeding.',
    adaGuidelineReference: 'ADA Council on Scientific Affairs: Interdental Cleaning Standard',
    suggestedService: 'Home Care Protocol',
    suggestedDentist: 'Preventive Dental Team',
    suggestedFee: 0,
    actionLabel: 'Log Flossing Streak',
  });

  return {
    reminders,
    lastCleaningDate,
    daysSinceLastVisit,
    overallRecallStatus,
    nextProphylaxisTargetDate,
    daysUntilNextProphylaxis,
  };
}

/**
 * Creates proactive portal notifications from wellness reminders and dispatches simulated multi-channel alerts
 */
export function createWellnessNotifications(
  reminders: WellnessReminder[],
  patientPhone: string = '+1 (555) 234-8910',
  patientEmail: string = 'ali.raza@example.com'
): { notifications: NotificationItem[]; newDispatchLogs: WellnessDispatchLog[] } {
  const generatedNotifs: NotificationItem[] = [];
  const newDispatchLogs: WellnessDispatchLog[] = [];
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  for (const r of reminders) {
    if (r.type === 'cleaning_prophylaxis') {
      let notifTitle = `Proactive Wellness: ${r.title}`;
      let notifMsg = r.description;

      generatedNotifs.push({
        id: `NOTIF-WELLNESS-${r.id}-${Date.now()}`,
        type: 'wellness_reminder',
        title: notifTitle,
        message: notifMsg,
        timestamp: 'Just now',
        read: false,
        priority: r.priority,
        actionUrl: 'booking',
        actionLabel: r.actionLabel,
        metadata: {
          lastVisitDate: r.lastVisitDate,
          targetDate: r.targetDate,
          daysSinceLastVisit: r.daysSinceLastVisit,
          reminderType: r.type,
        },
      });

      // Add SMS and Email dispatch simulation
      newDispatchLogs.push({
        id: `DISP-${Date.now()}-1`,
        timestamp: `Today at ${nowStr}`,
        channel: 'sms',
        recipient: patientPhone,
        title: `SMS Reminder: Dental Cleaning & Check-up`,
        snippet: `DentCare Reminder: Your 6-month check-up target is ${r.targetDate} (${r.daysRemaining > 0 ? `${r.daysRemaining} days left` : 'Due now'}). Reply 1 to book or open your patient portal.`,
        status: 'delivered',
      });

      newDispatchLogs.push({
        id: `DISP-${Date.now()}-2`,
        timestamp: `Today at ${nowStr}`,
        channel: 'email',
        recipient: patientEmail,
        title: `Preventive Care Notice: ${r.title}`,
        snippet: `Dear Ali, our records show your last cleaning was on ${r.lastVisitDate}. Scheduling your routine prophylaxis keeps your dental health score at 88/100.`,
        status: 'delivered',
      });
    } else if (r.type === 'tooth_monitoring' && (r.status === 'due_now' || r.status === 'due_soon')) {
      generatedNotifs.push({
        id: `NOTIF-WELLNESS-T47-${Date.now()}`,
        type: 'clinical_alert',
        title: `Tooth 47 Watch Alert`,
        message: r.description,
        timestamp: 'Just now',
        read: false,
        priority: 'high',
        actionUrl: 'tooth_map',
        actionLabel: 'Inspect Tooth 47 in FDI Map',
        metadata: {
          lastVisitDate: r.lastVisitDate,
          reminderType: r.type,
        },
      });
    }
  }

  return { notifications: generatedNotifs, newDispatchLogs };
}

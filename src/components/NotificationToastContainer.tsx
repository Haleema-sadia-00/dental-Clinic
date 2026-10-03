import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { Bell, X, Calendar, Pill, AlertTriangle, ShieldCheck } from 'lucide-react';

export const NotificationToastContainer: React.FC = () => {
  const { notifications, markNotificationRead } = usePatient();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  // Show latest 2 unread notifications that haven't been dismissed from toast view
  const activeToasts = notifications
    .filter(n => !n.read && !dismissedIds.includes(n.id))
    .slice(0, 2);

  if (activeToasts.length === 0) return null;

  const handleDismiss = (id: string) => {
    setDismissedIds(prev => [...prev, id]);
    markNotificationRead(id);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'appointment_reminder':
        return <Calendar className="w-4 h-4 text-[#008080]" />;
      case 'medication_alert':
        return <Pill className="w-4 h-4 text-[#008080]" />;
      case 'clinical_alert':
      case 'billing_alert':
        return <AlertTriangle className="w-4 h-4 text-[#FF6F61]" />;
      default:
        return <Bell className="w-4 h-4 text-[#008080]" />;
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm w-full space-y-2 pointer-events-none">
      {activeToasts.map(toast => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-white border border-[#008080] rounded-xl shadow-xl p-3.5 flex items-start gap-3 transition-all animate-in slide-in-from-bottom-2"
        >
          <div className="w-8 h-8 rounded-lg bg-[#E6F2F2] flex items-center justify-center shrink-0">
            {getIcon(toast.type)}
          </div>
          <div className="flex-1 min-w-0 text-xs">
            <div className="flex items-center justify-between gap-1 mb-0.5">
              <span className="font-bold text-[#004D4D] truncate">{toast.title}</span>
              <span className="text-[10px] text-[#3E6B6B]">{toast.timestamp}</span>
            </div>
            <p className="text-[#0F2A2A] text-[11px] leading-snug">{toast.message}</p>
          </div>
          <button
            onClick={() => handleDismiss(toast.id)}
            className="text-[#3E6B6B] hover:text-[#004D4D] p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

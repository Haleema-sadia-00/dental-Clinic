import React, { useState, useRef, useEffect } from 'react';
import { usePatient } from '../context/PatientContext';
import {
  Send,
  ShieldCheck,
  Paperclip,
  CheckCheck,
  AlertCircle,
  Clock,
  Sparkles,
  User,
} from 'lucide-react';

export const CareTeamMessaging: React.FC = () => {
  const { messages, sendMessage, patient, setIsGeminiChatOpen } = usePatient();
  const [inputText, setInputText] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'urgent'>('normal');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText, urgency);
    setInputText('');
    setUrgency('normal');
  };

  const handleQuickQuestion = (q: string) => {
    sendMessage(q, 'normal');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6F2F2]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg text-[#004D4D]">
                Care Team Direct Messaging Channel
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D] border border-[#008080]/30">
                End-to-End Encrypted
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B] mt-0.5">
              Secure, HIPAA-compliant asynchronous direct line to Dr. Sara Khan and Front Desk Reception.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setIsGeminiChatOpen(true)}
              className="flex items-center gap-1.5 bg-[#004D4D] hover:bg-[#008080] text-white font-bold px-3 py-1.5 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF6F61]" />
              <span>Instant AI Concierge</span>
            </button>
            <span className="flex items-center gap-1.5 bg-[#F8FAFA] text-[#004D4D] font-bold px-3 py-1.5 rounded-lg border border-[#C9DADA]">
              <ShieldCheck className="w-4 h-4 text-[#008080]" />
              <span>TLS 1.3 / E2EE Active</span>
            </span>
          </div>
        </div>

        {/* Quick Triage Bar */}
        <div className="pt-3 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-[#3E6B6B] font-semibold whitespace-nowrap">Suggested Inquiries:</span>
          {[
            'Any post-operative pain precautions for tooth 46?',
            'Can I take ibuprofen along with amoxicillin?',
            'Confirming my arrival time for Oct 8',
          ].map(q => (
            <button
              key={q}
              onClick={() => handleQuickQuestion(q)}
              className="px-2.5 py-1 bg-[#F8FAFA] hover:bg-[#E6F2F2] border border-[#C9DADA] rounded-full text-[#004D4D] whitespace-nowrap cursor-pointer transition-colors"
            >
              + {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread Container */}
      <div className="bg-white border border-[#C9DADA] rounded-xl shadow-xs overflow-hidden flex flex-col h-[520px]">
        {/* Chat Header */}
        <div className="bg-[#004D4D] text-white px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#008080] border-2 border-white flex items-center justify-center font-bold text-xs">
              SK
            </div>
            <div>
              <div className="font-bold text-sm">Dr. Sara Khan & Dental Care Team</div>
              <div className="text-[11px] text-[#E6F2F2]/80 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Online · Typical response time: &lt; 15 mins during clinic hours</span>
              </div>
            </div>
          </div>
          <div className="text-right text-xs text-[#E6F2F2]/70 font-mono">
            Room: CHAT-PT-88201
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#F8FAFA]">
          {messages.map(msg => {
            const isPatient = msg.senderRole === 'patient';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isPatient ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-[#3E6B6B] mb-1 px-1">
                  <span className="font-semibold text-[#004D4D]">{msg.senderName}</span>
                  <span>·</span>
                  <span>{msg.timestamp}</span>
                  {msg.urgency === 'urgent' && (
                    <span className="text-[#FF6F61] font-bold border border-[#FF6F61] bg-white px-1 rounded text-[9px]">
                      URGENT
                    </span>
                  )}
                </div>

                <div
                  className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                    isPatient
                      ? 'bg-[#008080] text-white rounded-tr-xs'
                      : 'bg-white text-[#0F2A2A] border border-[#C9DADA] rounded-tl-xs'
                  }`}
                >
                  <p>{msg.content}</p>

                  <div className="mt-2 flex items-center justify-end gap-1 text-[10px] opacity-80">
                    <ShieldCheck className="w-3 h-3" />
                    <span>E2EE</span>
                    {isPatient && <CheckCheck className="w-3 h-3 ml-1" />}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Box */}
        <form onSubmit={handleSend} className="p-4 bg-white border-t border-[#C9DADA] space-y-2">
          <div className="flex items-center justify-between text-xs pb-1">
            <div className="flex items-center gap-2">
              <span className="text-[#3E6B6B] font-semibold">Priority:</span>
              <button
                type="button"
                onClick={() => setUrgency('normal')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                  urgency === 'normal'
                    ? 'bg-[#008080] text-white'
                    : 'bg-[#F8FAFA] text-[#004D4D] border border-[#C9DADA]'
                }`}
              >
                Normal Inquiry
              </button>
              <button
                type="button"
                onClick={() => setUrgency('urgent')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                  urgency === 'urgent'
                    ? 'bg-white border-2 border-[#FF6F61] text-[#004D4D]'
                    : 'bg-[#F8FAFA] text-[#004D4D] border border-[#C9DADA]'
                }`}
              >
                Urgent Clinical Concern
              </button>
            </div>
            <span className="text-[10px] text-[#3E6B6B]">
              Encrypted before transmission
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Type your message to Dr. Sara Khan or Front Desk..."
              className="flex-1 p-2.5 bg-[#F8FAFA] border border-[#C9DADA] rounded-xl text-xs text-[#0F2A2A] focus:outline-none focus:border-[#008080]"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="bg-[#008080] hover:bg-[#004D4D] disabled:opacity-40 text-white p-2.5 rounded-xl font-bold cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

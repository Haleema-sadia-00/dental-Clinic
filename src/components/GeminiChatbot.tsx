import React, { useState, useEffect, useRef } from 'react';
import { usePatient } from '../context/PatientContext';
import {
  Sparkles,
  Send,
  X,
  Minimize2,
  Maximize2,
  Trash2,
  ShieldCheck,
  Bot,
  User,
  AlertCircle,
  Calendar,
  Clock,
  ChevronDown,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { ChatMessageTurn } from '../types';

interface GeminiChatbotProps {
  embedded?: boolean;
}

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({ embedded = false }) => {
  const {
    patient,
    healthMetrics,
    wellnessData,
    appointments,
    teethRecords,
    isGeminiChatOpen,
    setIsGeminiChatOpen,
    chatPrefillMessage,
    quickBookWellnessCleaning,
    setActiveTab,
  } = usePatient();

  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash');
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Multi-turn conversation history
  const [conversation, setConversation] = useState<ChatMessageTurn[]>([
    {
      id: 'INIT-1',
      role: 'model',
      content: `Hello ${patient.name}! I am your **DentCare AI Dental Wellness Assistant**.\n\nI have reviewed your clinical records: Your last dental cleaning was on **${wellnessData.lastCleaningDate}** (Ultrasonic Scaling). Your next recommended 6-month check-up and prophylaxis is scheduled for **${wellnessData.nextProphylaxisTargetDate}**.\n\nYou also have an upcoming appointment for **Tooth 46 (Root Canal Stage 2) on Oct 8 at 11:30 AM** with Dr. Sara Khan.\n\nHow can I help you with your oral wellness, appointment scheduling, or post-op care today?`,
      timestamp: 'Today at 09:00 AM',
      modelUsed: 'gemini-2.5-flash',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of thread
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isGeminiChatOpen || embedded) {
      scrollToBottom();
    }
  }, [conversation, isGeminiChatOpen, embedded]);

  // Handle prefilled messages from other panels
  useEffect(() => {
    if (chatPrefillMessage) {
      setInputText(chatPrefillMessage);
    }
  }, [chatPrefillMessage]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userTurn: ChatMessageTurn = {
      id: 'USER-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Append user message immediately
    const updatedConversation = [...conversation, userTurn];
    setConversation(updatedConversation);
    setInputText('');
    setIsLoading(true);

    try {
      // Build server payload: send multi-turn history
      const payloadMessages = updatedConversation.map(turn => ({
        role: turn.role,
        content: turn.content,
      }));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: payloadMessages,
          model: selectedModel,
          patientContext: {
            patientName: patient.name,
            lastScalingDate: wellnessData.lastCleaningDate,
            daysSinceLastVisit: wellnessData.daysSinceLastVisit,
            nextRecommendedVisit: wellnessData.nextProphylaxisTargetDate,
            activeAllergies: healthMetrics.activeAllergies,
            flossingStreakDays: healthMetrics.flossingStreakDays,
            dentalHealthScore: healthMetrics.dentalHealthScore,
          },
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();

      const modelTurn: ChatMessageTurn = {
        id: 'AI-' + Date.now(),
        role: 'model',
        content: data.reply || 'I received your inquiry. How else can I assist with your dental health?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.model || selectedModel,
      };

      setConversation(prev => [...prev, modelTurn]);
    } catch (err: any) {
      console.error('Chat submit error:', err);
      const fallbackTurn: ChatMessageTurn = {
        id: 'AI-ERR-' + Date.now(),
        role: 'model',
        content: `I'm currently running in clinical offline mode. Regarding your inquiry on dental wellness:\n\n* **Last visit:** ${wellnessData.lastCleaningDate} (Scaling & Polish).\n* **Recall target:** ${wellnessData.nextProphylaxisTargetDate} (${wellnessData.daysUntilNextProphylaxis > 0 ? `${wellnessData.daysUntilNextProphylaxis} days remaining` : 'Due now'}).\n* **Safety alert:** Penicillin/Amoxicillin hypersensitivity documented on chart.\n\nWould you like me to book your next routine prophylaxis with Dr. Sara Khan?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
      };
      setConversation(prev => [...prev, fallbackTurn]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearHistory = () => {
    setConversation([
      {
        id: 'INIT-' + Date.now(),
        role: 'model',
        content: `Conversation reset. I am here to assist you with dental wellness check-up reminders, procedure explanations, and oral hygiene tips.`,
        timestamp: 'Just now',
        modelUsed: selectedModel,
      },
    ]);
  };

  // Quick suggestion chips
  const suggestionChips = [
    { label: 'When is my next cleaning due?', prompt: 'When is my next dental cleaning due based on my last visit date, and why is a 6-month recall recommended?' },
    { label: 'Tooth 47 cold sensitivity', prompt: 'What should I do about the cold sensitivity watch on Tooth 47 recorded in my Sep 12 visit?' },
    { label: 'Is Amoxicillin safe for me?', prompt: 'Can I take Amoxicillin if I experience dental pain?' },
    { label: 'Why can’t I brush off tartar at home?', prompt: 'Why is professional ultrasonic scaling needed every 6 months if I brush and floss daily?' },
    { label: 'Prepare for Oct 8 Root Canal visit', prompt: 'What should I expect for my Root Canal Stage 2 appointment on October 8 with Dr. Sara Khan?' },
  ];

  // If embedded in a dedicated tab or page
  const containerClasses = embedded
    ? 'w-full h-[650px] bg-white rounded-2xl border border-[#C9DADA] shadow-xs flex flex-col overflow-hidden'
    : isExpanded
    ? 'fixed inset-2 sm:inset-10 z-50 bg-white rounded-2xl shadow-2xl border border-[#C9DADA] flex flex-col overflow-hidden'
    : isMinimized
    ? 'fixed bottom-20 md:bottom-5 right-4 z-50 w-72 sm:w-80 bg-white rounded-xl shadow-xl border border-[#C9DADA] overflow-hidden'
    : 'fixed inset-x-2 bottom-20 md:bottom-5 md:right-5 md:inset-x-auto z-50 w-auto md:w-[440px] h-[520px] sm:h-[580px] max-h-[78vh] bg-white rounded-2xl shadow-2xl border border-[#C9DADA] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300';

  if (!isGeminiChatOpen && !embedded) {
    return (
      <button
        onClick={() => setIsGeminiChatOpen(true)}
        className="fixed bottom-20 md:bottom-5 right-4 md:right-5 z-40 bg-[#004D4D] hover:bg-[#008080] text-white px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full shadow-xl flex items-center gap-2 transition-all transform hover:scale-105 cursor-pointer border-2 border-white"
        aria-label="Open AI Dental Wellness Assistant"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6F61] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF6F61]"></span>
        </span>
        <Sparkles className="w-4 h-4 text-[#FF6F61]" />
        <span className="text-xs font-extrabold tracking-wide">AI Concierge</span>
        <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono hidden sm:inline">Gemini</span>
      </button>
    );
  }

  return (
    <div className={containerClasses}>
      {/* Header */}
      <div className="bg-[#004D4D] text-white p-3.5 px-4 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#008080] flex items-center justify-center text-white font-bold text-xs border border-white/30">
            🦷
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm tracking-tight">DentCare AI Wellness Concierge</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            </div>
            <div className="text-[10px] text-[#E6F2F2]/80 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-[#008080]" />
              <span>HIPAA Compliant · Multi-turn Gemini AI</span>
            </div>
          </div>
        </div>

        {/* Window controls */}
        {!embedded && (
          <div className="flex items-center gap-1 text-[#E6F2F2]">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1.5 hover:bg-white/10 rounded cursor-pointer transition-colors"
              title={isMinimized ? 'Expand' : 'Minimize'}
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 hover:bg-white/10 rounded cursor-pointer transition-colors hidden sm:block"
              title={isExpanded ? 'Restore' : 'Maximize'}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsGeminiChatOpen(false)}
              className="p-1.5 hover:bg-white/10 rounded cursor-pointer transition-colors"
              title="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Model Selection Bar */}
      {!isMinimized && (
        <div className="bg-[#F8FAFA] px-3.5 py-2 border-b border-[#C9DADA] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1 text-[#3E6B6B]">
            <span className="text-[11px] font-semibold">Model:</span>
            <select
              value={selectedModel}
              onChange={e => setSelectedModel(e.target.value)}
              className="bg-white border border-[#C9DADA] rounded-md px-2 py-0.5 text-[11px] font-bold text-[#004D4D] focus:border-[#008080] outline-hidden cursor-pointer"
            >
              <option value="gemini-2.5-flash">gemini-2.5-flash (Standard Model)</option>
              <option value="gemini-3.5-flash">gemini-3.5-flash (General Tasks)</option>
              <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast Triage)</option>
              <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Complex Tasks)</option>
            </select>
          </div>

          <button
            onClick={handleClearHistory}
            className="text-[10px] text-[#3E6B6B] hover:text-[#FF6F61] flex items-center gap-1 cursor-pointer transition-colors"
            title="Clear message history"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      )}

      {/* Scrollable Message Thread */}
      {!isMinimized && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFA]/60">
          {/* Grounded Patient Context Pill */}
          <div className="p-2.5 rounded-xl bg-[#E6F2F2] border border-[#008080]/30 text-xs text-[#004D4D] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#008080] shrink-0" />
              <span>
                Last cleaning: <strong className="font-bold">{wellnessData.lastCleaningDate}</strong> · Recall target:{' '}
                <strong className="font-bold">{wellnessData.nextProphylaxisTargetDate}</strong>
              </span>
            </div>
            <button
              onClick={() => quickBookWellnessCleaning()}
              className="text-[10px] font-extrabold bg-[#008080] text-white px-2 py-1 rounded hover:bg-[#004D4D] transition-colors whitespace-nowrap cursor-pointer"
            >
              Book Now
            </button>
          </div>

          {conversation.map(turn => {
            const isUser = turn.role === 'user';
            return (
              <div
                key={turn.id}
                className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-full bg-[#004D4D] flex items-center justify-center text-white text-xs shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5 text-[#E6F2F2]" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs ${
                    isUser
                      ? 'bg-[#008080] text-white rounded-tr-xs'
                      : 'bg-white text-[#0F2A2A] border border-[#C9DADA] rounded-tl-xs'
                  }`}
                >
                  <div className="whitespace-pre-line prose-xs">
                    {turn.content}
                  </div>

                  <div
                    className={`text-[9px] mt-1.5 flex items-center justify-between gap-2 ${
                      isUser ? 'text-[#E6F2F2]/80' : 'text-[#3E6B6B]'
                    }`}
                  >
                    <span>{turn.timestamp}</span>
                    {turn.modelUsed && !isUser && (
                      <span className="font-mono text-[9px] text-[#008080]">
                        {turn.modelUsed}
                      </span>
                    )}
                  </div>
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-full bg-[#008080]/20 border border-[#008080] flex items-center justify-center text-[#004D4D] font-bold text-xs shrink-0 mt-0.5">
                    {patient.avatarInitials}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-2.5 items-center text-xs text-[#3E6B6B]">
              <div className="w-7 h-7 rounded-full bg-[#004D4D] flex items-center justify-center text-white shrink-0">
                <RefreshCw className="w-3.5 h-3.5 text-[#E6F2F2] animate-spin" />
              </div>
              <div className="bg-white px-3 py-2 rounded-xl border border-[#C9DADA] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#008080] animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-[#008080] animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 rounded-full bg-[#008080] animate-bounce [animation-delay:0.4s]"></span>
                <span className="text-[11px] text-[#3E6B6B] ml-1">Analyzing dental records with {selectedModel}...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Suggestion Chips */}
      {!isMinimized && (
        <div className="p-2.5 bg-[#F8FAFA] border-t border-[#C9DADA] overflow-x-auto whitespace-nowrap flex gap-1.5">
          {suggestionChips.map(chip => (
            <button
              key={chip.label}
              onClick={() => handleSendMessage(chip.prompt)}
              className="text-[11px] font-medium bg-white hover:bg-[#E6F2F2] text-[#004D4D] border border-[#C9DADA] hover:border-[#008080] px-2.5 py-1 rounded-full transition-colors cursor-pointer shrink-0"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      {!isMinimized && (
        <div className="p-3 bg-white border-t border-[#C9DADA] shrink-0">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about check-up recall, cleaning rationale, tooth care..."
              disabled={isLoading}
              className="flex-1 bg-[#F8FAFA] border border-[#C9DADA] rounded-xl px-3.5 py-2.5 text-xs text-[#0F2A2A] placeholder-[#3E6B6B] focus:border-[#008080] focus:bg-white outline-hidden transition-all"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim() || isLoading}
              className={`p-2.5 rounded-xl font-bold transition-all cursor-pointer ${
                inputText.trim() && !isLoading
                  ? 'bg-[#008080] hover:bg-[#004D4D] text-white shadow-xs'
                  : 'bg-[#E6F2F2] text-[#3E6B6B] cursor-not-allowed'
              }`}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#3E6B6B] mt-1.5 px-1">
            <span>Press Enter to send · Powered by Google Gemini</span>
            <button
              onClick={() => setActiveTab('wellness')}
              className="text-[#008080] font-semibold hover:underline"
            >
              View Full Wellness Schedule →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

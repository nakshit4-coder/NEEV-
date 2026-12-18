import React, { useState } from 'react';
import { Bot, Send, Sparkles, X, BookMarked, CalendarClock, AlertCircle } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  studentName?: string;
}

export const AIAssistantDrawer: React.FC<Props> = ({ isOpen, onClose, studentName = 'Aarav Sharma' }) => {
  const { db } = useStore();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Namaste ${studentName}! I am the NEEV Academic Mentor (Demo Mode). Ask me for a 7-day revision plan, weak chapter diagnosis, or a Physics/Chemistry/Biology concept explanation.`,
    },
  ]);

  if (!isOpen) return null;

  const generateDemoReply = (prompt: string): string => {
    const p = prompt.toLowerCase();
    if (p.includes('plan') || p.includes('schedule') || p.includes('study')) {
      return `Suggested 7-Day Study Plan (based on your recent mock test accuracy of 84%):\n• Mon & Wed: Mathematics — Definite Integration & Vectors (45 mins DPP + 15 PYQs).\n• Tue & Thu: Physics — Rotational Dynamics FBD & Rolling Motion revision.\n• Fri: Chemistry — Ionic Equilibrium & Named Organic Reactions.\n• Sat: Error Notebook review + 1 timed 60-min sectional test.`;
    }
    if (p.includes('weak') || p.includes('chapter') || p.includes('improve')) {
      return `Weak Chapter Diagnosis (Illustrative Demo):\n1. Mathematics — Definite Integration (accuracy ~68% vs target 85%). Focus on King's Property and Leibniz differentiation.\n2. Physics — Rotational Dynamics (torque about instantaneous axis).\nRecommended Action: Solve DPP #07 in Learning Resources and schedule a Saturday 10:00 AM Doubt Clinic slot.`;
    }
    if (p.includes('newton') || p.includes('gauss') || p.includes('physics') || p.includes('inertia')) {
      return `Concept Breakdown:\n• Always draw an isolated Free Body Diagram (FBD) before writing ΣF = ma.\n• For rolling without slipping on a stationary surface: v_cm = ωR and static friction adjusts to prevent relative slip at the contact point.\nWant 3 practice numericals on this topic?`;
    }
    return `Great question! Based on NEEV's Learning Methodology (Concept → Practice → Testing → Analysis):\n1. Review the core NCERT derivation first.\n2. Practice 10 graded problems from your batch DPP.\n3. Note any calculation errors in your Error Log.\n(Note: Production deployment connects this endpoint securely to /api/ai-assistant via server-side Gemini API; no paid key is required in Demo Mode.)`;
  };

  const handleSend = (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;
    const reply = generateDemoReply(query);
    setMessages((prev) => [...prev, { role: 'user', text: query }, { role: 'assistant', text: reply }]);
    if (!textToSend) setInput('');
  };

  return (
    <div className="fixed inset-y-0 right-0 z-[75] w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
      <div className="bg-[#0B1739] px-5 py-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-2.5">
          <Bot className="w-5 h-5 text-[#F5B942]" />
          <div>
            <p className="text-sm font-bold">NEEV AI Academic Assistant</p>
            <p className="text-[11px] text-slate-300">
              {db.settings.featureToggles.aiAssistantEnabled ? 'Interactive Demo Engine · No API Key Needed' : 'Disabled by Admin'}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="text-slate-300 hover:text-white p-1" aria-label="Close AI assistant">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5">
        <button
          onClick={() => handleSend('Generate a 7-day study plan for me')}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#2563EB]"
        >
          <CalendarClock className="w-3.5 h-3.5 text-[#2563EB]" />
          7-Day Study Plan
        </button>
        <button
          onClick={() => handleSend('Identify my weak chapters and revision steps')}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#2563EB]"
        >
          <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
          Weak Chapters
        </button>
        <button
          onClick={() => handleSend('Explain Physics rolling without slipping concept')}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#2563EB]"
        >
          <BookMarked className="w-3.5 h-3.5 text-emerald-600" />
          Concept Doubt
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for revision tips, study plan, or doubt help..."
          className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center p-2.5 rounded-lg bg-[#0B1739] hover:bg-[#142659] text-white"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
      <div className="px-4 py-1.5 bg-slate-50 dark:bg-slate-950 text-[11px] text-slate-400 flex items-center gap-1">
        <Sparkles className="w-3 h-3 text-[#F5B942]" />
        <span>Server-side Gemini API adapter ready at /api/ai-assistant</span>
      </div>
    </div>
  );
};

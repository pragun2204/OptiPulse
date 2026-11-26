import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Send, 
  Mic, 
  MicOff, 
  Image as ImageIcon, 
  Paperclip, 
  Volume2, 
  Sparkles, 
  Activity, 
  Heart, 
  Wind, 
  Check, 
  X,
  Play,
  RotateCcw
} from 'lucide-react';
import { NavTab, VitalMeasurement, ChatMessage } from '../types/health';
import { healthApi } from '../services/api';

interface AssistantPageProps {
  vitals?: VitalMeasurement;
  onNavigate: (tab: NavTab) => void;
}

// 3D Robot Avatar SVG matching the reference screenshot
export const RobotAvatar: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 80 }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="filter drop-shadow-[0_10px_20px_rgba(0,122,255,0.25)]">
      <defs>
        <linearGradient id="botHeadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="botEyeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="100%" stopColor="#007AFF" />
        </linearGradient>
        <linearGradient id="botEarGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      {/* Floating Ambient Shadow */}
      <ellipse cx="50" cy="94" rx="26" ry="4" fill="#000000" opacity="0.12" />

      {/* Top Antenna */}
      <line x1="50" y1="20" x2="50" y2="10" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="8" r="4.5" fill="#00D4FF" className="animate-pulse" />
      <circle cx="50" cy="8" r="2.5" fill="#FFFFFF" />

      {/* Side Ears / Headphone discs */}
      <rect x="14" y="38" width="8" height="24" rx="4" fill="url(#botEarGrad)" />
      <rect x="78" y="38" width="8" height="24" rx="4" fill="url(#botEarGrad)" />

      {/* Main Head Base */}
      <rect x="20" y="20" width="60" height="54" rx="20" fill="url(#botHeadGrad)" stroke="#94A3B8" strokeWidth="1.5" />

      {/* Dark Visor Screen */}
      <rect x="26" y="30" width="48" height="28" rx="12" fill="#0F172A" />

      {/* Glowing Cyan Robotic Eyes */}
      <ellipse cx="38" cy="43" rx="6" ry="7" fill="url(#botEyeGrad)" className="animate-pulse" />
      <circle cx="40" cy="41" r="2" fill="#FFFFFF" />

      <ellipse cx="62" cy="43" rx="6" ry="7" fill="url(#botEyeGrad)" className="animate-pulse" />
      <circle cx="64" cy="41" r="2" fill="#FFFFFF" />

      {/* Cheerful Mouth Line */}
      <path d="M44,51 Q50,55 56,51" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" fill="none" />

      {/* Body / Shoulders */}
      <path d="M30,78 Q50,72 70,78 L74,90 L26,90 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
      {/* Chest glowing pulse badge */}
      <circle cx="50" cy="82" r="3" fill="#007AFF" />
    </svg>
  </div>
);

export const AssistantPage: React.FC<AssistantPageProps> = ({ vitals, onNavigate }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showBreathingExercise, setShowBreathingExercise] = useState<boolean>(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [breathTimer, setBreathTimer] = useState<number>(4);
  const [breathCycles, setBreathCycles] = useState<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const hr = vitals?.heartRate ?? 82;
  const spo2 = vitals?.spo2 ?? 98;
  const resp = vitals?.respirationRate ?? 16;
  const stress = vitals?.stressLevel ?? 'Low';

  // Initialize conversation matching the reference screenshot exactly
  useEffect(() => {
    const initialText = `I've analyzed your rPPG scan. Heart rate is normal at ${hr} BPM, SpO2 is ${spo2}%, but stress seems slightly elevated. Ensure you take deep breaths. Would you like a breathing exercise?`;
    
    setMessages([
      {
        id: 'msg-initial',
        sender: 'ai',
        text: initialText,
        timestamp: '10:30 AM',
        action: 'start_exercise',
        vitalsContext: { heartRate: hr, spo2, respirationRate: resp }
      }
    ]);
  }, [hr, spo2, resp]);

  // Scroll to bottom of message stream
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Guided breathing timer effect (4-7-8 technique)
  useEffect(() => {
    if (!showBreathingExercise) return;

    const interval = setInterval(() => {
      setBreathTimer((prev) => {
        if (prev <= 1) {
          if (breathPhase === 'Inhale') {
            setBreathPhase('Hold');
            return 7;
          } else if (breathPhase === 'Hold') {
            setBreathPhase('Exhale');
            return 8;
          } else {
            setBreathPhase('Inhale');
            setBreathCycles((c) => c + 1);
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [showBreathingExercise, breathPhase]);

  // Speech Recognition (Speech-to-Text)
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your message.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.warn('Speech recognition error:', e);
      setIsListening(false);
    }
  };

  // Text-to-Speech (TTS)
  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.05;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const res = await healthApi.askAssistant(text);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: res.action as any
      };
      setMessages((prev) => [...prev, aiMsg]);
      speakText(res.reply);
    } catch (e) {
      // Offline fallback
      setTimeout(() => {
        const fallbackMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: `I've analyzed your signals. Heart rate is ${hr} BPM, and oxygen saturation is at ${spo2}%. Take slow, deep breaths to support autonomic stability.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          action: 'start_exercise'
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      }, 700);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-8 flex flex-col min-h-[calc(100vh-100px)]">
      {/* Top Header matching mobile Screen 5 */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/70 mb-4">
        <button
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2 text-slate-700 hover:text-[#111827] text-sm font-bold transition-colors group"
        >
          <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
            <ArrowLeft className="w-4 h-4 text-slate-600" />
          </div>
          <span>AI Assistant</span>
        </button>

        {/* Live Vitals Context Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs text-xs font-semibold text-slate-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Synced with rPPG: <strong>{hr} BPM</strong></span>
        </div>
      </div>

      {/* Mascot / Robot Avatar presentation matching screenshot */}
      <div className="flex flex-col items-center justify-center py-4 text-center">
        <RobotAvatar size={84} className="hover:scale-105 transition-transform duration-300" />
        <h2 className="text-base font-extrabold text-[#111827] mt-3">
          OptiPulse Health AI
        </h2>
        <p className="text-xs text-slate-400">
          Continuous contactless physiological inference & wellness recommendations
        </p>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto space-y-4 py-4 px-1">
        {messages.map((msg) => {
          const isAi = msg.sender === 'ai';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isAi ? 'items-start' : 'items-end'} animate-in fade-in duration-200`}
            >
              <div
                className={`max-w-[85%] sm:max-w-lg p-4 rounded-3xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                  isAi
                    ? 'bg-white text-slate-800 border border-slate-100 rounded-tl-sm'
                    : 'bg-[#007AFF] text-white rounded-tr-sm shadow-md shadow-[#007AFF]/20'
                }`}
              >
                <p>{msg.text}</p>

                {/* Interactive Action Button for AI message */}
                {isAi && msg.action === 'start_exercise' && (
                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => setShowBreathingExercise(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-300 hover:border-[#007AFF] text-[#111827] hover:text-[#007AFF] text-xs font-bold shadow-xs hover:shadow-sm transition-all"
                    >
                      <Wind className="w-3.5 h-3.5 text-[#007AFF]" />
                      <span>Start exercise</span>
                    </button>
                    <button
                      onClick={() => speakText(msg.text)}
                      className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                      title="Read aloud"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <span className="text-[10px] text-slate-400 mt-1 px-2 font-medium">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2 bg-white px-4 py-3 rounded-full border border-slate-200 max-w-[120px] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#007AFF] animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-[#007AFF] animate-bounce delay-100" />
            <span className="w-2 h-2 rounded-full bg-[#007AFF] animate-bounce delay-200" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div className="flex items-center gap-2 overflow-x-auto py-2 no-scrollbar">
        {[
          'Start breathing exercise',
          'Analyze my current vitals',
          'How is my SpO2 level?',
          'Tips for lower stress'
        ].map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(prompt)}
            className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap shadow-xs hover:shadow-sm transition-all"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Bottom Chat Input Bar matching screenshot */}
      <div className="pt-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2 bg-white rounded-full p-2 border border-slate-200/90 shadow-md focus-within:ring-2 focus-within:ring-[#007AFF]/30 transition-all"
        >
          {/* Photo icon */}
          <button
            type="button"
            className="w-9 h-9 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors"
            title="Attach Image"
          >
            <ImageIcon className="w-4 h-4" />
          </button>

          {/* Document / paperclip icon */}
          <button
            type="button"
            className="w-9 h-9 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors"
            title="Attach Document"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          {/* Speech-to-Text Microphone button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
              isListening
                ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30'
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title={isListening ? 'Stop Listening' : 'Speak Message (Voice Input)'}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={isListening ? 'Listening to your voice...' : 'Type a message...'}
            className="flex-1 bg-transparent text-xs sm:text-sm text-[#111827] placeholder:text-slate-400 outline-none px-2 font-medium"
          />

          {/* Blue Send Button */}
          <button
            type="submit"
            disabled={!inputMessage.trim()}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md ${
              inputMessage.trim()
                ? 'bg-[#007AFF] text-white hover:bg-blue-600 hover:scale-105 shadow-[#007AFF]/30'
                : 'bg-slate-100 text-slate-300 cursor-not-allowed'
            }`}
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Guided 4-7-8 Breathing Exercise Modal */}
      {showBreathingExercise && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center space-y-6 shadow-2xl border border-slate-100 relative">
            <button
              onClick={() => setShowBreathingExercise(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#007AFF] text-xs font-bold uppercase tracking-wider mb-2">
                4-7-8 Relaxing Breath
              </span>
              <h3 className="text-xl font-extrabold text-[#111827]">
                Calm Your Heart & Mind
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Completed cycles: {breathCycles}
              </p>
            </div>

            {/* Expanding / Contracting Breathing Circle */}
            <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full transition-all duration-1000 ${
                  breathPhase === 'Inhale'
                    ? 'scale-100 bg-[#007AFF]/15 border-4 border-[#007AFF]'
                    : breathPhase === 'Hold'
                    ? 'scale-105 bg-purple-500/15 border-4 border-purple-500'
                    : 'scale-75 bg-emerald-500/15 border-4 border-emerald-500'
                }`}
              />

              <div className="relative z-10 space-y-1">
                <span className="text-3xl font-black text-[#111827] font-mono">
                  {breathTimer}s
                </span>
                <p className="text-sm font-bold text-[#007AFF] uppercase tracking-wide">
                  {breathPhase}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {breathPhase === 'Inhale' && 'Breathe in slowly through your nose into your belly.'}
              {breathPhase === 'Hold' && 'Hold your breath gently and stay relaxed.'}
              {breathPhase === 'Exhale' && 'Release your breath smoothly through your mouth.'}
            </p>

            <button
              onClick={() => setShowBreathingExercise(false)}
              className="btn-pill-dark w-full py-2.5 text-xs font-bold"
            >
              Finish Exercise
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

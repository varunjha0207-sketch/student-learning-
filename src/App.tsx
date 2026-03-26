/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  MicOff, 
  MessageSquare, 
  History, 
  ChevronRight, 
  X, 
  ArrowLeft,
  Trash2,
  Sparkles,
  Loader2,
  Send,
  Volume2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { Mode, SessionConfig, Message, SessionHistory } from './types';
import { useSpeech } from './hooks/useSpeech';
import { getTutorResponse, getFeedback } from './lib/gemini';

// --- Theme Colors ---
// Soft Blue: #EBF5FF, #3B82F6
// Soft Purple: #F3E8FF, #8B5CF6
// White: #FFFFFF

// --- Components ---

const Button = ({ className, variant = 'primary', ...props }: any) => {
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 shadow-lg',
    secondary: 'bg-white text-blue-600 border border-blue-100 hover:bg-blue-50 shadow-sm',
    ghost: 'bg-transparent text-gray-500 hover:bg-gray-100',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100',
    purple: 'bg-purple-600 text-white hover:bg-purple-700 shadow-purple-200 shadow-lg',
  };
  return (
    <button 
      className={cn('px-6 py-3 rounded-2xl font-semibold transition-all active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2', variants[variant as keyof typeof variants], className)} 
      {...props} 
    />
  );
};

const Card = ({ children, className, onClick }: any) => (
  <motion.div 
    whileHover={{ y: -6, boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' }}
    onClick={onClick}
    className={cn('bg-white p-8 rounded-[2rem] border border-blue-50 shadow-xl shadow-blue-900/5 transition-all cursor-pointer flex flex-col items-start text-left', className)}
  >
    {children}
  </motion.div>
);

// --- Pages ---

const LandingPage = ({ onStart }: { onStart: () => void }) => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFF] p-6 text-center overflow-hidden relative">
    {/* Decorative Blobs */}
    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-60" />
    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-100 rounded-full blur-[120px] opacity-60" />

    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-4xl relative z-10"
    >
      <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-blue-50 text-blue-600 text-sm font-bold mb-8 border border-blue-100">
        <Sparkles size={16} />
        The Future of Learning
      </div>
      <h1 className="text-6xl md:text-8xl font-black text-gray-900 mb-8 tracking-tight leading-[1.1]">
        EduVoice AI <br />
        <span className="text-blue-600">AI Voice Tutor</span>
      </h1>
      <p className="text-xl md:text-2xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
        Practice interviews, explanations, Q&A, language, and meditation with an AI voice tutor.
      </p>
      <Button onClick={onStart} className="text-xl px-12 py-6 rounded-[2rem] mx-auto">
        Get Started <ChevronRight size={24} />
      </Button>
    </motion.div>
  </div>
);

const DashboardPage = ({ onSelectMode, onOpenHistory }: { onSelectMode: (mode: Mode) => void, onOpenHistory: () => void }) => {
  const modes: { id: Mode; title: string; desc: string; icon: string; color: string }[] = [
    { id: 'interview', title: 'Mock Interview', desc: 'Simulate real job interviews and get instant feedback.', icon: '🎯', color: 'bg-blue-50' },
    { id: 'lecture', title: 'Topic Lecture', desc: 'Learn any topic with a personalized AI explanation.', icon: '📚', color: 'bg-purple-50' },
    { id: 'qa', title: 'Q&A Practice', desc: 'Master subjects through interactive questioning.', icon: '❓', color: 'bg-indigo-50' },
    { id: 'language', title: 'Language Learning', desc: 'Improve your fluency in English or Hindi.', icon: '🌍', color: 'bg-emerald-50' },
    { id: 'meditation', title: 'Meditation Coaching', desc: 'Relax and focus with guided mindfulness.', icon: '🧘‍♂️', color: 'bg-orange-50' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFF] py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-6 mb-16">
          <div className="text-center md:text-left">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">Dashboard</h2>
            <p className="text-xl text-gray-500 font-medium">Select a learning mode to begin your session.</p>
          </div>
          <Button variant="secondary" onClick={onOpenHistory} className="bg-white border-none shadow-md">
            <History size={20} /> View History
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {modes.map((mode) => (
            <Card key={mode.id} onClick={() => onSelectMode(mode.id)}>
              <div className={cn('text-5xl mb-8 p-4 rounded-3xl inline-block', mode.color)}>
                {mode.icon}
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-4">{mode.title}</h3>
              <p className="text-gray-500 font-medium mb-8 leading-relaxed">{mode.desc}</p>
              <div className="mt-auto flex items-center text-blue-600 font-bold text-lg group">
                Start Session <ChevronRight size={20} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

const ConfigModal = ({ mode, onClose, onStart }: { mode: Mode, onClose: () => void, onStart: (config: SessionConfig) => void }) => {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [language, setLanguage] = useState<'English' | 'Hindi'>('English');

  return (
    <div className="fixed inset-0 bg-blue-900/20 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white rounded-[3rem] p-12 max-w-xl w-full shadow-2xl border border-blue-50"
      >
        <div className="flex justify-between items-center mb-10">
          <h3 className="text-3xl font-black text-gray-900">Session Setup</h3>
          <button onClick={onClose} className="p-3 hover:bg-gray-100 rounded-full transition-colors cursor-pointer text-gray-400"><X size={24} /></button>
        </div>

        <div className="space-y-10">
          <div>
            <label className="block text-lg font-bold text-gray-700 mb-4">What do you want to learn?</label>
            <input 
              type="text" 
              placeholder="e.g. Quantum Physics, Job Interview, React Hooks"
              className="w-full px-8 py-5 rounded-[2rem] bg-blue-50/50 border-2 border-transparent focus:border-blue-200 focus:bg-white outline-none text-lg font-medium transition-all"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-lg font-bold text-gray-700 mb-4">Difficulty Level</label>
            <div className="grid grid-cols-3 gap-4">
              {['Easy', 'Medium', 'Hard'].map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d as any)}
                  className={cn('py-4 rounded-2xl border-2 font-bold transition-all cursor-pointer', 
                    difficulty === d ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200' : 'bg-white text-gray-500 border-gray-100 hover:border-blue-100')}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-lg font-bold text-gray-700 mb-4">Preferred Language</label>
            <div className="grid grid-cols-2 gap-4">
              {['English', 'Hindi'].map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l as any)}
                  className={cn('py-4 rounded-2xl border-2 font-bold transition-all cursor-pointer', 
                    language === l ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200' : 'bg-white text-gray-500 border-gray-100 hover:border-blue-100')}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <Button 
            disabled={!topic}
            onClick={() => onStart({ mode, topic, difficulty, language })}
            className="w-full py-6 rounded-[2rem] text-xl"
          >
            Start Session
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

const VoiceRoomPage = ({ config, onEnd }: { config: SessionConfig, onEnd: (messages: Message[]) => void }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<'Idle' | 'Listening' | 'Thinking' | 'Speaking'>('Idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [textInput, setTextInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const processUserMessage = async (text: string) => {
    if (!text.trim()) return;
    
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setTextInput('');
    
    setStatus('Thinking');
    try {
      const aiResponse = await getTutorResponse(config, [...messages, userMsg]);
      const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: aiResponse, timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);
      
      speak(
        aiResponse, 
        config.language, 
        () => setStatus('Speaking'), 
        () => setStatus('Idle')
      );
    } catch (error) {
      console.error(error);
      setStatus('Idle');
    }
  };

  const { 
    isListening, 
    partialTranscript, 
    isSupported, 
    error, 
    startListening, 
    stopListening, 
    speak 
  } = useSpeech(processUserMessage);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, partialTranscript]);

  // Initial greeting
  useEffect(() => {
    const greet = async () => {
      setStatus('Thinking');
      const greeting = `Hello! I'm your tutor for today. We're going to talk about ${config.topic} in ${config.mode.replace('-', ' ')} mode. Are you ready to start?`;
      const msg: Message = { id: Date.now().toString(), role: 'assistant', content: greeting, timestamp: Date.now() };
      setMessages([msg]);
      
      speak(
        greeting, 
        config.language, 
        () => setStatus('Speaking'), 
        () => setStatus('Idle')
      );
    };
    greet();
  }, []);

  useEffect(() => {
    if (isListening) setStatus('Listening');
    else if (status === 'Listening') setStatus('Idle');
  }, [isListening]);

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(config.language);
    }
  };

  const handleGenerateFeedback = async () => {
    setIsGeneratingFeedback(true);
    try {
      const result = await getFeedback(messages);
      setFeedback(result);
      
      // Save to history
      const historyItem: SessionHistory = {
        id: Date.now().toString(),
        config,
        messages,
        feedback: result,
        timestamp: Date.now()
      };
      const existing = JSON.parse(localStorage.getItem('eduvoice_history') || '[]');
      localStorage.setItem('eduvoice_history', JSON.stringify([historyItem, ...existing]));
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] p-4 md:p-10 flex flex-col">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-6">
            <button onClick={() => onEnd(messages)} className="p-4 bg-white hover:bg-gray-50 rounded-2xl shadow-sm transition-colors cursor-pointer text-gray-600">
              <ArrowLeft size={24} />
            </button>
            <div>
              <h2 className="text-3xl font-black text-gray-900 capitalize">{config.mode.replace('-', ' ')}</h2>
              <p className="text-lg text-gray-500 font-medium">{config.topic} • {config.difficulty}</p>
            </div>
          </div>
          <Button variant="secondary" onClick={handleGenerateFeedback} disabled={messages.length < 2 || isGeneratingFeedback} className="bg-white">
            {isGeneratingFeedback ? <Loader2 className="animate-spin" /> : 'Generate Feedback'}
          </Button>
        </div>

        {/* Main Content */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10 overflow-hidden">
          {/* Left Column: Avatar & Mic */}
          <div className="lg:col-span-7 bg-white rounded-[3rem] shadow-xl shadow-blue-900/5 flex flex-col items-center justify-center p-12 relative overflow-hidden border border-blue-50">
            {/* Ambient Background */}
            <div className="absolute inset-0 pointer-events-none">
              <div className={cn("absolute inset-0 bg-blue-50 transition-opacity duration-1000", status === 'Listening' ? 'opacity-100' : 'opacity-0')} />
              <div className={cn("absolute inset-0 bg-purple-50 transition-opacity duration-1000", status === 'Thinking' ? 'opacity-100' : 'opacity-0')} />
            </div>
            
            <div className="relative z-10 flex flex-col items-center w-full">
              <div className={cn("w-64 h-64 rounded-full bg-blue-100 flex items-center justify-center mb-16 transition-all duration-700 relative", 
                status === 'Listening' && "scale-110 shadow-[0_0_100px_rgba(59,130,246,0.3)]",
                status === 'Speaking' && "scale-105 shadow-[0_0_100px_rgba(139,92,246,0.2)]")}>
                <div className="text-9xl">🤖</div>
                {/* Status Rings */}
                {status !== 'Idle' && (
                  <div className="absolute inset-[-20px] rounded-full border-4 border-blue-200/50 animate-ping" />
                )}
              </div>

              <div className="flex flex-col items-center gap-8">
                <button 
                  onClick={handleMicToggle}
                  className={cn("w-32 h-32 rounded-full flex items-center justify-center transition-all active:scale-90 shadow-2xl cursor-pointer relative group",
                    isListening ? "bg-red-500 shadow-red-200" : "bg-blue-600 shadow-blue-200 hover:bg-blue-700")}
                >
                  {isListening ? <MicOff size={48} className="text-white" /> : <Mic size={48} className="text-white" />}
                  {/* Glow Effect */}
                  <div className={cn("absolute inset-0 rounded-full blur-2xl transition-opacity", isListening ? "bg-red-400 opacity-50" : "bg-blue-400 opacity-0 group-hover:opacity-30")} />
                </button>
                
                <div className="text-center">
                  <p className={cn("text-3xl font-black mb-2 transition-colors", 
                    status === 'Listening' ? 'text-red-500' : status === 'Thinking' ? 'text-purple-600' : status === 'Speaking' ? 'text-blue-600' : 'text-gray-900')}>
                    {status}...
                  </p>
                  <p className="text-lg text-gray-400 font-bold uppercase tracking-widest">
                    {status === 'Idle' ? 'Tap to speak' : 'Tutor is interacting'}
                  </p>
                  {error && (
                    <p className="mt-4 text-red-500 font-bold text-sm bg-red-50 px-4 py-2 rounded-xl border border-red-100 animate-pulse">
                      {error}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Live Transcript Box */}
            <div className="absolute bottom-12 left-12 right-12 bg-white/80 backdrop-blur-md border border-blue-100 p-6 rounded-[2rem] shadow-lg min-h-[100px] flex flex-col justify-center">
              <p className="text-blue-600 text-xs uppercase font-black mb-2 tracking-widest">Live Transcript</p>
              <p className="text-gray-600 text-xl font-medium italic leading-relaxed">
                {partialTranscript || (isListening ? 'Listening to you...' : 'Waiting for your voice...')}
              </p>
            </div>
          </div>

          {/* Right Column: Chat Area */}
          <div className="lg:col-span-5 bg-white rounded-[3rem] shadow-xl shadow-blue-900/5 flex flex-col overflow-hidden border border-blue-50">
            <div className="p-8 border-b border-blue-50 bg-blue-50/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageSquare size={24} className="text-blue-600" />
                <span className="font-black text-xl text-gray-900">Session Log</span>
              </div>
              <div className="px-4 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-black uppercase tracking-wider">
                Live
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
              {messages.map((msg) => (
                <div key={msg.id} className={cn("flex flex-col", msg.role === 'user' ? "items-end" : "items-start")}>
                  <div className={cn("max-w-[90%] p-6 rounded-[2rem] text-lg font-medium leading-relaxed shadow-sm", 
                    msg.role === 'user' ? "bg-blue-600 text-white rounded-tr-none" : "bg-gray-100 text-gray-800 rounded-tl-none")}>
                    {msg.content}
                  </div>
                  <span className="text-[10px] font-black text-gray-300 mt-2 uppercase tracking-widest">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              {status === 'Thinking' && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-6 rounded-[2rem] rounded-tl-none flex gap-2">
                    <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" />
                    <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Text Input Fallback */}
            <div className="p-8 border-t border-blue-50 bg-gray-50/30">
              <div className="relative flex items-center">
                <input 
                  type="text" 
                  placeholder="Type a message..."
                  className="w-full pl-8 pr-16 py-5 rounded-[2rem] bg-white border-2 border-transparent focus:border-blue-200 outline-none text-lg font-medium shadow-sm"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && textInput.trim() && processUserMessage(textInput)}
                />
                <button 
                  onClick={() => textInput.trim() && processUserMessage(textInput)}
                  className="absolute right-3 p-4 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors cursor-pointer shadow-lg shadow-blue-200"
                >
                  <Send size={20} />
                </button>
              </div>
              {!isSupported && (
                <p className="text-center text-xs text-red-400 font-bold mt-4 uppercase tracking-widest">
                  Voice recognition not supported in this browser. Please use text input.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Feedback Section (Styled Box under chat) */}
        <AnimatePresence>
          {feedback && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-10 bg-white rounded-[3rem] p-12 shadow-xl border border-blue-50"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-3xl font-black text-gray-900 flex items-center gap-3">
                  <Sparkles className="text-blue-600" /> Session Feedback & Notes
                </h3>
                <button onClick={() => setFeedback(null)} className="p-3 hover:bg-gray-100 rounded-full transition-colors cursor-pointer text-gray-400"><X size={24} /></button>
              </div>
              
              <div className="prose prose-blue max-w-none text-gray-600 text-xl font-medium leading-relaxed markdown-body">
                <ReactMarkdown>{feedback}</ReactMarkdown>
              </div>

              <div className="mt-12 flex justify-center">
                <Button onClick={() => onEnd(messages)} className="px-16 py-6 rounded-[2rem] text-xl">
                  Finish Session
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const HistoryPage = ({ onBack, onOpenSession }: { onBack: () => void, onOpenSession: (session: SessionHistory) => void }) => {
  const [history, setHistory] = useState<SessionHistory[]>([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem('eduvoice_history') || '[]');
    setHistory(data);
  }, []);

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = history.filter(s => s.id !== id);
    setHistory(updated);
    localStorage.setItem('eduvoice_history', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-8 mb-16">
          <button onClick={onBack} className="p-4 bg-white hover:bg-gray-50 rounded-2xl shadow-sm transition-colors cursor-pointer text-gray-600">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-5xl font-black text-gray-900">Learning History</h2>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[3rem] border-4 border-dashed border-blue-100 shadow-sm">
            <History size={80} className="mx-auto text-blue-100 mb-8" />
            <p className="text-2xl text-gray-400 font-bold">No sessions recorded yet.</p>
            <Button onClick={onBack} className="mt-10 mx-auto">Start Learning Now</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {history.map((session) => (
              <motion.div 
                key={session.id} 
                whileHover={{ scale: 1.01 }}
                onClick={() => onOpenSession(session)}
                className="bg-white p-8 rounded-[2.5rem] border border-blue-50 shadow-xl shadow-blue-900/5 flex items-center justify-between group cursor-pointer transition-all"
              >
                <div className="flex items-center gap-8">
                  <div className="w-20 h-20 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center text-4xl">
                    {session.config.mode === 'interview' ? '🎯' : session.config.mode === 'lecture' ? '📚' : session.config.mode === 'qa' ? '❓' : session.config.mode === 'language' ? '🌍' : '🧘‍♂️'}
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 capitalize mb-2">{session.config.mode.replace('-', ' ')}: {session.config.topic}</h3>
                    <div className="flex items-center gap-4 text-gray-400 font-bold text-sm uppercase tracking-widest">
                      <span>{new Date(session.timestamp).toLocaleDateString()}</span>
                      <span className="w-2 h-2 bg-blue-200 rounded-full" />
                      <span>{session.messages.length} messages</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Button variant="ghost" className="text-blue-600 font-black">View Details</Button>
                  <button 
                    onClick={(e) => deleteSession(e, session.id)}
                    className="p-4 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all cursor-pointer"
                  >
                    <Trash2 size={24} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const SessionDetailModal = ({ session, onClose }: { session: SessionHistory, onClose: () => void }) => (
  <div className="fixed inset-0 bg-blue-900/20 backdrop-blur-md flex items-center justify-center p-4 z-50">
    <motion.div 
      initial={{ scale: 0.9, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      className="bg-white rounded-[3rem] p-12 max-w-5xl w-full shadow-2xl max-h-[90vh] flex flex-col border border-blue-50"
    >
      <div className="flex justify-between items-center mb-10">
        <div>
          <h3 className="text-3xl font-black text-gray-900 capitalize mb-2">{session.config.mode.replace('-', ' ')}: {session.config.topic}</h3>
          <p className="text-lg text-gray-400 font-bold uppercase tracking-widest">{new Date(session.timestamp).toLocaleString()}</p>
        </div>
        <button onClick={onClose} className="p-3 hover:bg-gray-100 rounded-full transition-colors cursor-pointer text-gray-400"><X size={24} /></button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-12 pr-4 scrollbar-hide">
        <section>
          <h4 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
            <Sparkles className="text-blue-600" size={28} /> AI Feedback & Notes
          </h4>
          <div className="bg-blue-50/50 p-10 rounded-[2.5rem] text-gray-600 text-xl font-medium leading-relaxed markdown-body border border-blue-100">
            <ReactMarkdown>{session.feedback || 'No feedback generated for this session.'}</ReactMarkdown>
          </div>
        </section>

        <section>
          <h4 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
            <MessageSquare className="text-blue-600" size={28} /> Full Transcript
          </h4>
          <div className="space-y-6">
            {session.messages.map((msg) => (
              <div key={msg.id} className={cn("flex flex-col", msg.role === 'user' ? "items-end" : "items-start")}>
                <div className={cn("max-w-[85%] p-6 rounded-[2rem] text-lg font-medium shadow-sm", 
                  msg.role === 'user' ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800")}>
                  <p className="text-[10px] uppercase font-black mb-2 opacity-50 tracking-widest">{msg.role}</p>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-12">
        <Button onClick={onClose} className="w-full py-6 rounded-[2rem] text-xl">Close Details</Button>
      </div>
    </motion.div>
  </div>
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'landing' | 'dashboard' | 'voiceroom' | 'history'>('landing');
  const [selectedMode, setSelectedMode] = useState<Mode | null>(null);
  const [sessionConfig, setSessionConfig] = useState<SessionConfig | null>(null);
  const [viewingSession, setViewingSession] = useState<SessionHistory | null>(null);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-blue-100 selection:text-blue-600">
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div key="landing" exit={{ opacity: 0, y: -20 }}>
            <LandingPage onStart={() => setView('dashboard')} />
          </motion.div>
        )}

        {view === 'dashboard' && (
          <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <DashboardPage 
              onSelectMode={(mode) => setSelectedMode(mode)} 
              onOpenHistory={() => setView('history')}
            />
          </motion.div>
        )}

        {view === 'voiceroom' && sessionConfig && (
          <motion.div key="voiceroom" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}>
            <VoiceRoomPage 
              config={sessionConfig} 
              onEnd={() => {
                setSessionConfig(null);
                setView('dashboard');
              }} 
            />
          </motion.div>
        )}

        {view === 'history' && (
          <motion.div key="history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <HistoryPage 
              onBack={() => setView('dashboard')} 
              onOpenSession={(session) => setViewingSession(session)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {selectedMode && (
          <ConfigModal 
            mode={selectedMode} 
            onClose={() => setSelectedMode(null)} 
            onStart={(config) => {
              setSessionConfig(config);
              setSelectedMode(null);
              setView('voiceroom');
            }} 
          />
        )}

        {viewingSession && (
          <SessionDetailModal 
            session={viewingSession} 
            onClose={() => setViewingSession(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

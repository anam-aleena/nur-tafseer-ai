import React, { useState, useRef, useEffect, useCallback, Component, ErrorInfo, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, ChatSession, Role, User } from './types';
import { geminiService } from './services/geminiService';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import Logo from './components/Logo';
import Auth from './components/Auth';
import { INITIAL_SUGGESTIONS, APP_NAME } from './constants';

/**
 * Robust Error Boundary to catch component-level crashes.
 */
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Application Error Boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#020617] p-6 text-center" dir="rtl">
          <div className="max-w-md w-full p-8 rounded-3xl border border-red-900/30 bg-red-950/10 backdrop-blur-xl">
            <div className="w-16 h-16 mx-auto mb-6 bg-red-500/10 rounded-full flex items-center justify-center">
              <i className="fas fa-triangle-exclamation text-red-500 text-2xl"></i>
            </div>
            <h1 className="urdu-font text-white text-2xl mb-4 font-bold">معذرت، ایک فنی خرابی پیش آگئی ہے۔</h1>
            <p className="text-slate-400 text-sm mb-8 urdu-font leading-relaxed">
              ایپلی کیشن کو لوڈ کرنے میں دشواری ہوئی ہے۔ براہ کرم صفحہ ریفریش کریں یا دوبارہ کوشش کریں۔
            </p>
            <button 
              onClick={() => window.location.reload()} 
              className="w-full px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl urdu-font font-bold transition-all shadow-lg shadow-emerald-950/50"
            >
              دوبارہ کوشش کریں (Refresh)
            </button>
            {this.state.error && (
              <pre className="mt-6 p-4 bg-black/40 rounded-xl text-[10px] text-red-400/50 text-left overflow-auto max-h-32 font-mono" dir="ltr">
                {this.state.error.message}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      return (savedTheme as 'light' | 'dark') || 'dark';
    }
    return 'dark';
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentSession = sessions.find(s => s.id === currentSessionId);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('nur_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error("Failed to load user session:", e);
      localStorage.removeItem('nur_user');
    }
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('nur_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('nur_user');
    setSessions([]);
    setCurrentSessionId('');
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentSession?.messages, isTyping]);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const handleNewChat = useCallback(() => {
    const newSession: ChatSession = {
      id: uuidv4(),
      title: 'نیا مکالمہ',
      messages: [],
      updatedAt: new Date(),
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
  }, []);

  useEffect(() => {
    if (user && sessions.length === 0) {
      handleNewChat();
    }
  }, [user, sessions.length, handleNewChat]);

  const updateSessionMessages = (sessionId: string, newMessages: Message[]) => {
    setSessions(prev => prev.map(session => {
      if (session.id === sessionId) {
        let title = session.title;
        if ((session.title === 'نیا مکالمہ' || session.title.includes('...')) && newMessages.length > 0) {
          const firstUserMsg = newMessages.find(m => m.role === Role.USER);
          if (firstUserMsg) title = firstUserMsg.content.slice(0, 35) + '...';
        }
        return { ...session, title, messages: newMessages, updatedAt: new Date() };
      }
      return session;
    }));
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || !currentSessionId || isTyping) return;
    
    // Check for API key presence
    if (!process.env.API_KEY) {
      const errorMsg: Message = { 
        id: uuidv4(), 
        role: Role.ASSISTANT, 
        content: "معذرت، اے پی آئی کی (API Key) موجود نہیں ہے۔ براہ کرم ماحول میں کنفیگر کریں۔", 
        timestamp: new Date() 
      };
      updateSessionMessages(currentSessionId, [...(currentSession?.messages || []), { id: uuidv4(), role: Role.USER, content: text, timestamp: new Date() }, errorMsg]);
      return;
    }

    const userMessage: Message = { id: uuidv4(), role: Role.USER, content: text, timestamp: new Date() };
    const currentMessages = currentSession?.messages || [];
    const updatedMessages = [...currentMessages, userMessage];
    updateSessionMessages(currentSessionId, updatedMessages);
    setInput('');
    setIsTyping(true);

    try {
      const history = updatedMessages.slice(0, -1).map(m => ({ 
        role: m.role === Role.USER ? 'user' as const : 'model' as const, 
        parts: [{ text: m.content }] 
      }));
      
      const assistantMessageId = uuidv4();
      const assistantMessage: Message = { id: assistantMessageId, role: Role.ASSISTANT, content: '', timestamp: new Date() };
      let fullContent = '';
      
      updateSessionMessages(currentSessionId, [...updatedMessages, assistantMessage]);

      const stream = geminiService.streamChat(history, text);
      for await (const chunk of stream) {
        fullContent += chunk;
        updateSessionMessages(currentSessionId, [...updatedMessages, { ...assistantMessage, content: fullContent }]);
      }

      const suggestions = await geminiService.generateFollowUpSuggestions(
        [...history, { role: 'user', parts: [{ text }] }],
        fullContent
      );

      if (suggestions.length > 0) {
        updateSessionMessages(currentSessionId, [...updatedMessages, { ...assistantMessage, content: fullContent, suggestions }]);
      }
    } catch (e: any) {
      console.error("Chat Error:", e);
      const errorMsg: Message = { 
        id: uuidv4(), 
        role: Role.ASSISTANT, 
        content: `رابطے میں دشواری ہے۔ ${e.message?.includes('403') ? 'اے پی آئی کی غلط ہے۔' : 'براہ کرم دوبارہ کوشش کریں۔'}`, 
        timestamp: new Date() 
      };
      updateSessionMessages(currentSessionId, [...updatedMessages, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const getIconForSuggestion = (suggestion: string) => {
    if (suggestion.includes('فاتحہ')) return 'fa-book-open';
    if (suggestion.includes('آیت الکرسی')) return 'fa-shield-halved';
    if (suggestion.includes('سود')) return 'fa-scale-balanced';
    if (suggestion.includes('کہف')) return 'fa-gem';
    if (suggestion.includes('تفہیم')) return 'fa-lightbulb';
    if (suggestion.includes('جلالین')) return 'fa-feather-pointed';
    return 'fa-comment-dots';
  };

  if (!user) {
    return <Auth onLogin={handleLogin} theme={theme} />;
  }

  return (
    <div className={`flex h-screen overflow-hidden ${theme === 'dark' ? 'bg-[#0a0f1c] text-slate-400' : 'bg-slate-50 text-slate-700'}`} dir="rtl">
      <Sidebar 
        sessions={sessions} currentSessionId={currentSessionId}
        onSelectSession={setCurrentSessionId} onNewChat={handleNewChat}
        onClose={() => setIsSidebarOpen(false)} onLogout={handleLogout} user={user}
        theme={theme} isOpen={isSidebarOpen}
      />

      <div className="flex-1 flex flex-col min-w-0 bg-pattern relative">
        <header className={`h-12 border-b flex items-center justify-between px-4 z-40 transition-colors duration-500 ${theme === 'dark' ? 'bg-[#0f172a]/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
          <div className="flex items-center space-x-3 space-x-reverse">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-emerald-500 p-1.5 hover:bg-emerald-500/10 rounded-lg"><i className="fas fa-bars-staggered text-sm"></i></button>
            <h2 className="text-xs font-bold urdu-font truncate opacity-80 max-w-[200px]">{currentSession?.title || 'تفسیر'}</h2>
          </div>
          <div className="flex items-center space-x-2 space-x-reverse">
             <button onClick={() => currentSessionId && updateSessionMessages(currentSessionId, [])} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-red-400 transition-colors" title="صاف کریں"><i className="fas fa-trash-alt text-[10px]"></i></button>
             <button onClick={toggleTheme} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-amber-500 transition-colors" title="تھیم تبدیل کریں"><i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'} text-[10px]`}></i></button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 md:px-12 py-4 scroll-smooth custom-scrollbar">
          <div className="max-w-2xl mx-auto w-full">
            {currentSession?.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[65vh] space-y-6">
                <Logo size="md" className="opacity-40 scale-75 animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                  {INITIAL_SUGGESTIONS.map((suggestion, i) => (
                    <button
                      key={i} onClick={() => sendMessage(suggestion)}
                      className={`text-right px-4 h-14 border rounded-2xl flex items-center justify-between group transition-all duration-300 shadow-sm active:scale-95 ${
                        theme === 'dark' ? 'bg-slate-900/60 border-slate-800 hover:border-emerald-500/40 hover:bg-slate-900' : 'bg-white border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/30'
                      }`}
                    >
                      <div className="flex items-center space-x-3 space-x-reverse overflow-hidden">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-50'}`}>
                          <i className={`fas ${getIconForSuggestion(suggestion)} text-[10px] text-slate-500 group-hover:text-emerald-500 transition-colors`}></i>
                        </div>
                        <span className="text-[12px] font-bold urdu-font text-slate-400 group-hover:text-emerald-500 transition-colors truncate">{suggestion}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 mt-4 pb-20">
                {currentSession?.messages.map((message) => (
                  <div key={message.id}>
                    <ChatMessage message={message} theme={theme} />
                    {message.role === Role.ASSISTANT && message.suggestions && message.suggestions.length > 0 && (
                      <div className="flex flex-wrap justify-start mr-11 mt-1 gap-1.5 animate-in fade-in slide-in-from-left-2 duration-500">
                        {message.suggestions.map((suggestion, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => sendMessage(suggestion)}
                            className={`px-4 py-2 rounded-full text-[11px] urdu-font font-bold transition-all border shadow-sm active:scale-90 ${
                              theme === 'dark' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10' : 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100'
                            }`}
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            {isTyping && (
              <div className="flex justify-start mt-2 mr-11">
                <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 shadow-sm">
                  <div className="flex space-x-1 space-x-reverse">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                  <span className="text-[10px] font-bold urdu-font text-emerald-500/80 mr-2">تحقیق جاری ہے...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        </main>

        <footer className={`p-4 border-t transition-all duration-500 z-40 ${theme === 'dark' ? 'bg-[#0a0f1c]/80 backdrop-blur-xl border-slate-900' : 'bg-white/80 backdrop-blur-xl border-slate-100'}`}>
          <div className="max-w-2xl mx-auto">
            <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="relative flex items-center group">
              <input
                type="text" 
                value={input} 
                onChange={(e) => setInput(e.target.value)}
                placeholder="تفسیر دریافت کریں..." 
                disabled={isTyping}
                className={`w-full border rounded-2xl py-4 pr-5 pl-14 text-sm text-right transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/60 disabled:opacity-50 urdu-font ${
                  theme === 'dark' ? 'bg-slate-900/50 border-slate-800 text-slate-100 placeholder:text-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                }`}
              />
              <div className="absolute left-2 top-1/2 -translate-y-1/2 px-2">
                <button
                  type="submit" 
                  disabled={!input.trim() || isTyping}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${input.trim() && !isTyping ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20' : 'text-slate-700 grayscale opacity-20'}`}
                >
                  <i className="fas fa-paper-plane text-[10px]"></i>
                </button>
              </div>
            </form>
            <p className="text-center mt-3 text-[9px] text-slate-600 urdu-font opacity-60">نورِ تفسیر آپ کے تدبر میں معاون ہے، حتمی رائے کے لیے علماء سے رجوع کریں۔</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
};

export default App;
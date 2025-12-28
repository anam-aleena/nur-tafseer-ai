
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, ChatSession, Role } from './types';
import { geminiService } from './services/geminiService';
import Sidebar from './components/Sidebar';
import ChatMessage from './components/ChatMessage';
import { INITIAL_SUGGESTIONS, APP_NAME } from './constants';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentSession?.messages, isTyping]);

  const handleNewChat = useCallback(() => {
    const newSession: ChatSession = {
      id: uuidv4(),
      title: 'New Discussion',
      messages: [],
      updatedAt: new Date(),
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
  }, []);

  // Initialize with a new chat if none exists
  useEffect(() => {
    if (sessions.length === 0) {
      handleNewChat();
    }
  }, [sessions.length, handleNewChat]);

  const updateSessionMessages = (sessionId: string, newMessages: Message[]) => {
    setSessions(prev => prev.map(session => {
      if (session.id === sessionId) {
        let title = session.title;
        if (session.title === 'New Discussion' && newMessages.length > 0) {
          title = newMessages[0].content.slice(0, 30) + (newMessages[0].content.length > 30 ? '...' : '');
        }
        return {
          ...session,
          title,
          messages: newMessages,
          updatedAt: new Date(),
        };
      }
      return session;
    }));
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || !currentSessionId || isTyping) return;

    const userMessage: Message = {
      id: uuidv4(),
      role: Role.USER,
      content: text,
      timestamp: new Date(),
    };

    const currentMessages = currentSession?.messages || [];
    const updatedMessages = [...currentMessages, userMessage];
    updateSessionMessages(currentSessionId, updatedMessages);
    setInput('');
    setIsTyping(true);

    try {
      const history = currentMessages.map(m => ({
        role: m.role === Role.USER ? 'user' as const : 'model' as const,
        parts: [{ text: m.content }],
      }));

      const assistantMessage: Message = {
        id: uuidv4(),
        role: Role.ASSISTANT,
        content: '',
        timestamp: new Date(),
      };

      let fullContent = '';
      const stream = geminiService.streamChat(history, text);

      // Add placeholder for assistant response
      updateSessionMessages(currentSessionId, [...updatedMessages, assistantMessage]);

      for await (const chunk of stream) {
        fullContent += chunk;
        updateSessionMessages(currentSessionId, [
          ...updatedMessages,
          { ...assistantMessage, content: fullContent }
        ]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage: Message = {
        id: uuidv4(),
        role: Role.ASSISTANT,
        content: "I'm sorry, I encountered an error connecting to the knowledge base. Please try again later.",
        timestamp: new Date(),
      };
      updateSessionMessages(currentSessionId, [...updatedMessages, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        sessions={sessions} 
        currentSessionId={currentSessionId}
        onSelectSession={setCurrentSessionId}
        onNewChat={handleNewChat}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center space-x-3">
            <button className="md:hidden text-slate-500 mr-2">
              <i className="fas fa-bars text-xl"></i>
            </button>
            <div className="flex flex-col">
              <h2 className="text-sm font-bold text-slate-800 leading-tight">
                {currentSession?.title || 'Tafseer Discussion'}
              </h2>
              <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider">Active Consultation</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
             <div className="flex -space-x-2">
               <div className="w-6 h-6 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-emerald-700" title="Al-Jalalayn">J</div>
               <div className="w-6 h-6 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-blue-700" title="Tafheem">T</div>
               <div className="w-6 h-6 rounded-full bg-amber-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-amber-700" title="Ma'ariful">M</div>
             </div>
             <button className="text-slate-400 hover:text-slate-600 transition-colors">
               <i className="fas fa-ellipsis-v"></i>
             </button>
          </div>
        </header>

        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8 custom-scrollbar">
          <div className="max-w-4xl mx-auto w-full">
            {currentSession?.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-in fade-in duration-700">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full"></div>
                  <div className="relative w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/20 rotate-3 transform">
                    <i className="fas fa-mosque text-white text-3xl"></i>
                  </div>
                </div>
                
                <div className="max-w-md space-y-3">
                  <h3 className="text-2xl font-bold text-slate-800">Assalamu Alaikum</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    I am {APP_NAME}, your guide to understanding the Quran through the lenses of 
                    <span className="text-emerald-600 font-medium"> Ma'ariful Qur'an</span>, 
                    <span className="text-emerald-600 font-medium"> Tafheem-ul-Qur'an</span>, and 
                    <span className="text-emerald-600 font-medium"> Tafsir al-Jalalayn</span>.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                  {INITIAL_SUGGESTIONS.map((suggestion, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(suggestion)}
                      className="text-left p-4 bg-white border border-slate-200 rounded-xl hover:border-emerald-300 hover:shadow-md transition-all duration-200 group"
                    >
                      <p className="text-xs text-slate-600 group-hover:text-emerald-700 font-medium">
                        {suggestion}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              currentSession?.messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))
            )}
            {isTyping && (
              <div className="flex justify-start mb-6">
                <div className="flex items-center space-x-2 text-emerald-600 bg-white border border-slate-100 px-4 py-2 rounded-full shadow-sm">
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest">Consulting Texts</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Input Area */}
        <footer className="p-4 md:p-6 bg-transparent">
          <div className="max-w-4xl mx-auto relative">
            <form onSubmit={handleSubmit} className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a Surah, Verse, or Concept..."
                disabled={isTyping}
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-6 pr-16 shadow-lg shadow-slate-200/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all text-sm md:text-base disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className={`absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  input.trim() && !isTyping
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/30'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                <i className="fas fa-paper-plane text-sm"></i>
              </button>
            </form>
            <p className="text-center mt-3 text-[10px] text-slate-400 font-medium">
              Knowledge base includes Ma'ariful Qur'an, Tafheem-ul-Qur'an, and Jalalain Sharif.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;

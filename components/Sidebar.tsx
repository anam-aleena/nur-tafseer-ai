
import React from 'react';
import { TAFSEER_REFERENCES, APP_NAME } from '../constants';
import { ChatSession, User } from '../types';
import Logo from './Logo';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onClose: () => void;
  onLogout: () => void;
  user: User | null;
  theme: 'light' | 'dark';
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ sessions, currentSessionId, onSelectSession, onNewChat, onClose, onLogout, user, theme, isOpen }) => {
  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[60] transition-opacity duration-300 md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <aside className={`fixed md:relative inset-y-0 right-0 z-[70] flex flex-col w-64 md:w-72 h-screen border-l transition-transform duration-500 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
      } ${
        theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-900 border-transparent shadow-2xl'
      }`}>
        {/* Close button for mobile */}
        <button 
          onClick={onClose}
          className="md:hidden absolute top-4 left-4 w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800 text-white border border-slate-700 shadow-xl"
        >
          <i className="fas fa-times text-sm"></i>
        </button>

        {/* User Profile Section */}
        {user && (
          <div className="p-5 border-b border-slate-800/50">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold uppercase">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-bold text-white truncate urdu-font leading-tight">{user.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
              </div>
              <button 
                onClick={onLogout}
                className="w-8 h-8 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-500 transition-colors"
                title="لاگ آؤٹ"
              >
                <i className="fas fa-sign-out-alt text-xs"></i>
              </button>
            </div>
          </div>
        )}

        {/* Branding */}
        <div className="p-6 pb-4 flex items-center space-x-3 space-x-reverse">
          <Logo size="md" className="scale-75" />
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight urdu-font leading-none">{APP_NAME}</h1>
            <span className="text-[9px] text-emerald-400 font-black uppercase tracking-[0.2em] block mt-1.5">Divine Exegesis AI</span>
          </div>
        </div>

        {/* New Chat Button */}
        <div className="px-5 py-3">
          <button 
            onClick={() => { onNewChat(); onClose(); }}
            className="w-full group relative flex items-center justify-center space-x-2 space-x-reverse bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white py-3 rounded-xl transition-all duration-300 font-bold shadow-lg overflow-hidden border border-white/10"
          >
            <i className="fas fa-plus text-[10px]"></i>
            <span className="urdu-font text-[15px]">نیا مکالمہ</span>
          </button>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto px-3 space-y-1.5 pb-6 custom-scrollbar">
          <p className="px-4 text-[9px] uppercase font-black tracking-[0.25em] text-slate-500 mb-2 mt-4">تاریخچہ</p>
          {sessions.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-600 urdu-font italic">کوئی گفتگو نہیں ملی</div>
          ) : (
            sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => { onSelectSession(session.id); onClose(); }}
                className={`w-full text-right px-4 py-3 rounded-xl flex items-center space-x-3 space-x-reverse transition-all duration-200 relative group border ${
                  currentSessionId === session.id 
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200' 
                    : 'text-slate-400 border-transparent hover:bg-slate-800/40 hover:text-slate-100'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${currentSessionId === session.id ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-700'}`}></div>
                <span className="truncate text-[13px] font-bold urdu-font leading-normal">{session.title}</span>
              </button>
            ))
          )}
        </div>

        {/* Sources Footer */}
        <div className={`p-6 border-t ${theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-950 border-slate-800'}`}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[9px] uppercase font-black tracking-[0.25em] text-slate-500">علمی مآخذ</span>
            <i className="fas fa-scroll text-slate-700 text-xs"></i>
          </div>
          <div className="space-y-4">
            {TAFSEER_REFERENCES.map((ref) => (
              <div key={ref.name} className="flex flex-col group">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-black text-slate-100 urdu-font leading-none">{ref.name}</span>
                  <span className="text-[8px] font-black px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 urdu-font">
                    {ref.focus}
                  </span>
                </div>
                <span className="text-[12px] text-slate-200 font-medium urdu-font leading-relaxed mt-1">{ref.author}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

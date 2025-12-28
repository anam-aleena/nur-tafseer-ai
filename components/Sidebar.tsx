
import React from 'react';
import { TAFSEER_REFERENCES, APP_NAME } from '../constants';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sessions, currentSessionId, onSelectSession, onNewChat }) => {
  return (
    <div className="hidden md:flex flex-col w-72 h-screen bg-slate-900 text-slate-300 border-r border-slate-800">
      <div className="p-6 flex items-center space-x-3">
        <div className="bg-emerald-500 p-2 rounded-lg">
          <i className="fas fa-quran text-white text-xl"></i>
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">{APP_NAME}</h1>
      </div>

      <div className="px-4 mb-4">
        <button 
          onClick={onNewChat}
          className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg transition-colors duration-200 font-medium shadow-lg shadow-emerald-900/20"
        >
          <i className="fas fa-plus text-xs"></i>
          <span>New Discussion</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        <p className="px-4 text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Recent Reflections</p>
        {sessions.length === 0 ? (
          <div className="px-4 py-3 text-sm text-slate-500 italic">No history yet</div>
        ) : (
          sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center space-x-3 transition-all duration-200 group ${
                currentSessionId === session.id 
                  ? 'bg-slate-800 text-white' 
                  : 'hover:bg-slate-800/50 text-slate-400'
              }`}
            >
              <i className={`fas fa-comment-dots text-xs ${currentSessionId === session.id ? 'text-emerald-400' : 'text-slate-600'}`}></i>
              <span className="truncate text-sm font-medium">{session.title}</span>
            </button>
          ))
        )}
      </div>

      <div className="p-4 bg-slate-950/50 border-t border-slate-800">
        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-3">Core References</p>
        <div className="space-y-3">
          {TAFSEER_REFERENCES.map((ref) => (
            <div key={ref.name} className="flex flex-col">
              <span className="text-xs font-semibold text-emerald-400">{ref.name}</span>
              <span className="text-[10px] text-slate-500">{ref.focus}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

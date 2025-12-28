
import React from 'react';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isAssistant = message.role === Role.ASSISTANT;

  return (
    <div className={`flex w-full mb-6 ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isAssistant ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full shadow-sm ${
          isAssistant ? 'bg-emerald-600 text-white mr-3' : 'bg-slate-200 text-slate-600 ml-3'
        }`}>
          {isAssistant ? <i className="fas fa-mosque"></i> : <i className="fas fa-user"></i>}
        </div>
        
        <div className={`flex flex-col ${isAssistant ? 'items-start' : 'items-end'}`}>
          <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
            isAssistant 
              ? 'bg-white border border-slate-100 text-slate-800 rounded-tl-none' 
              : 'bg-emerald-700 text-white rounded-tr-none'
          }`}>
            <div className="prose prose-sm max-w-none whitespace-pre-wrap">
              {message.content}
            </div>
          </div>
          <span className="text-[10px] mt-1 text-slate-400 font-medium">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;

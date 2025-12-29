
import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
  theme?: 'light' | 'dark';
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, theme = 'light' }) => {
  const isAssistant = message.role === Role.ASSISTANT;
  const [copied, setCopied] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shareMenuRef.current && !shareMenuRef.current.contains(event.target as Node)) {
        setShowShareMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const cleanContentForSharing = (content: string) => {
    return content
      .replace(/\[arabic\]/g, '')
      .replace(/\[\/arabic\]/g, '')
      .replace(/[*#_~`>]/g, '')
      .trim();
  };

  const getValidUrl = () => {
    try {
      const url = new URL(window.location.href);
      return url.protocol.startsWith('http') ? window.location.href : '';
    } catch (e) {
      return '';
    }
  };

  const handleCopy = async (textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      setShowShareMenu(false);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleNativeShare = async () => {
    const cleanedText = cleanContentForSharing(message.content);
    const shareContent = `${cleanedText}\n\n— نورِ تفسیر اے آئی سے حاصل کردہ معلومات`;
    const validUrl = getValidUrl();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'نورِ تفسیر',
          text: shareContent,
          url: validUrl || undefined
        });
        setShowShareMenu(false);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') handleCopy(shareContent);
      }
    } else {
      handleCopy(shareContent);
    }
  };

  const shareToPlatform = (platform: 'whatsapp' | 'twitter' | 'telegram') => {
    const cleanedText = cleanContentForSharing(message.content);
    const text = encodeURIComponent(`${cleanedText.slice(0, 300)}...\n\n— نورِ تفسیر اے آئی`);
    const validUrl = getValidUrl();
    const url = validUrl ? encodeURIComponent(validUrl) : '';
    const links = {
      whatsapp: `https://api.whatsapp.com/send?text=${text}${url ? '%20' + url : ''}`,
      twitter: `https://twitter.com/intent/tweet?text=${text}${url ? '&url=' + url : ''}`,
      telegram: `https://t.me/share/url?text=${text}${url ? '&url=' + url : ''}`
    };
    window.open(links[platform], '_blank');
    setShowShareMenu(false);
  };

  const TextRenderer = ({ children }: { children?: React.ReactNode }) => {
    if (!children) return null;
    if (typeof children !== 'string') return <>{children}</>;
    const arabicPartRegex = /\[arabic\]([\s\S]*?)\[\/arabic\]|([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\s]{12,})/g;
    const parts = children.split(arabicPartRegex);
    return (
      <>
        {parts.map((part, i) => {
          if (!part) return null;
          const isArabic = /[\u0600-\u06FF]/.test(part);
          const cleanPart = part.replace(/\[\/?arabic\]/g, '').trim();
          return isArabic ? (
            <span key={i} className={`relative arabic-text block my-3 text-center p-4 rounded-xl border leading-normal font-medium text-[12px] md:text-[14px] group/arabic ${
              theme === 'dark' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-50' : 'bg-emerald-50 border-emerald-100 text-emerald-900'
            }`}>
              <button 
                onClick={(e) => { e.stopPropagation(); handleCopy(cleanPart); }}
                className="absolute top-2 left-2 opacity-0 group-hover/arabic:opacity-100 transition-opacity p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500"
                title="آیت کاپی کریں"
              >
                <i className="fas fa-copy text-[10px]"></i>
              </button>
              {cleanPart}
            </span>
          ) : (
            <span key={i} className="opacity-100">{part}</span>
          );
        })}
      </>
    );
  };

  return (
    <div className={`flex w-full mb-6 group animate-in fade-in slide-in-from-bottom-2 duration-300 ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex w-full md:max-w-[90%] ${isAssistant ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 shadow-sm border transition-all duration-300 ${
          isAssistant 
            ? (theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200')
            : (theme === 'dark' ? 'bg-emerald-900/50 border-emerald-800/50' : 'bg-emerald-100 border-emerald-200')
        } ${isAssistant ? 'ml-3' : 'mr-3'}`}>
          {isAssistant ? (
            <i className="fas fa-star text-emerald-500/40 text-[10px]"></i>
          ) : (
            <i className="fas fa-user text-[10px] text-emerald-600"></i>
          )}
        </div>
        
        <div className={`flex flex-col flex-1 ${isAssistant ? 'items-start' : 'items-end'}`}>
          <div className={`px-4 py-3 rounded-2xl w-full border shadow-sm transition-all duration-300 relative ${
            isAssistant 
              ? (theme === 'dark' ? 'bg-slate-900/60 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50') 
              : (theme === 'dark' ? 'bg-emerald-900/40 border-emerald-800/30 text-emerald-50' : 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-200/50')
          }`}>
            
            <div className="urdu-font text-[12px] md:text-[13.5px] leading-relaxed font-medium">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ children }) => <div className="mb-2 last:mb-0"><TextRenderer>{children}</TextRenderer></div>,
                  strong: ({ children }) => <strong className={`font-bold mx-0.5 ${isAssistant ? 'text-emerald-500' : 'text-emerald-100'}`}>{children}</strong>,
                  li: ({ children }) => <li className="mr-4 list-disc mb-1"><TextRenderer>{children}</TextRenderer></li>,
                  ul: ({ children }) => <ul className="mb-3 mt-1">{children}</ul>,
                  h1: ({ children }) => <h1 className="text-[13px] font-bold text-emerald-500 mb-2 border-b border-emerald-500/10 pb-1">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-[12px] font-bold text-emerald-400 mb-2">{children}</h2>
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
            
            <div className={`mt-3 pt-2 border-t border-slate-500/10 flex items-center justify-between opacity-80 ${!isAssistant && theme === 'light' ? 'border-white/10' : ''}`}>
              <span className={`text-[8px] font-mono ${!isAssistant && theme === 'light' ? 'text-emerald-100' : 'text-slate-500'}`}>
                {message.timestamp.toLocaleTimeString('ur-PK', { hour: '2-digit', minute: '2-digit' })}
              </span>
              
              <div className="flex items-center space-x-1 space-x-reverse">
                <button onClick={() => handleCopy(message.content)} className={`p-1.5 rounded-lg transition-all flex items-center space-x-1 space-x-reverse ${!isAssistant && theme === 'light' ? 'hover:bg-emerald-700 text-emerald-100' : (theme === 'dark' ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500')}`}>
                  <i className={`fas ${copied ? 'fa-check text-emerald-500' : 'fa-copy'} text-[8px]`}></i>
                  <span className="text-[8px] urdu-font">{copied ? 'کاپی ہو گیا' : 'کاپی'}</span>
                </button>

                {isAssistant && (
                  <div className="relative" ref={shareMenuRef}>
                    <button onClick={() => setShowShareMenu(!showShareMenu)} className={`p-1.5 rounded-lg transition-all flex items-center space-x-1 space-x-reverse ${theme === 'dark' ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`} title="شیئر کریں">
                      <i className="fas fa-share-nodes text-[8px]"></i>
                      <span className="text-[8px] urdu-font">شیئر</span>
                    </button>

                    {showShareMenu && (
                      <div className={`absolute bottom-full mb-2 right-0 w-44 rounded-xl shadow-2xl border p-1 z-50 animate-in fade-in slide-in-from-bottom-2 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                        <div className="px-3 py-2 border-b border-slate-500/10 mb-1">
                          <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Sharing Options</span>
                        </div>
                        <button onClick={() => shareToPlatform('whatsapp')} className="w-full flex items-center justify-between px-3 py-2 hover:bg-emerald-500/10 rounded-lg transition-colors group">
                          <span className="urdu-font text-[11px] text-slate-400 group-hover:text-emerald-500">واٹس ایپ</span>
                          <i className="fab fa-whatsapp text-emerald-500"></i>
                        </button>
                        <button onClick={() => shareToPlatform('telegram')} className="w-full flex items-center justify-between px-3 py-2 hover:bg-sky-500/10 rounded-lg transition-colors group">
                          <span className="urdu-font text-[11px] text-slate-400 group-hover:text-sky-500">ٹیلی گرام</span>
                          <i className="fab fa-telegram text-sky-500"></i>
                        </button>
                        <button onClick={() => shareToPlatform('twitter')} className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-500/10 rounded-lg transition-colors group">
                          <span className="urdu-font text-[11px] text-slate-400 group-hover:text-slate-200">ٹویٹر (X)</span>
                          <i className="fab fa-twitter text-slate-400 group-hover:text-slate-100"></i>
                        </button>
                        <div className="h-px bg-slate-500/10 my-1"></div>
                        <button onClick={handleNativeShare} className="w-full flex items-center justify-between px-3 py-2 hover:bg-emerald-500/10 rounded-lg transition-colors group">
                          <span className="urdu-font text-[11px] text-slate-400 group-hover:text-emerald-500">مزید متبادل</span>
                          <i className="fas fa-ellipsis-h text-slate-500 group-hover:text-emerald-500"></i>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;

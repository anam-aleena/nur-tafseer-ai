
import React, { useState } from 'react';
import { User } from '../types';
import Logo from './Logo';
import { APP_NAME } from '../constants';

interface AuthProps {
  onLogin: (user: User) => void;
  theme: 'light' | 'dark';
}

const Auth: React.FC<AuthProps> = ({ onLogin, theme }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Mimic API delay for realistic feel
    setTimeout(() => {
      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: isLogin ? (email.split('@')[0]) : name,
        email: email,
      };
      onLogin(mockUser);
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-6 bg-pattern ${theme === 'dark' ? 'bg-[#020617]' : 'bg-slate-50'}`}>
      <div className="w-full max-w-md animate-in fade-in zoom-in duration-700">
        <div className="flex flex-col items-center mb-8">
          <Logo size="lg" className="mb-4 scale-90" />
          <h1 className="text-3xl font-bold text-emerald-500 urdu-font mb-1">{APP_NAME}</h1>
          <p className={`text-xs uppercase tracking-[0.3em] font-black ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Divine Wisdom Companion</p>
        </div>

        <div className={`w-full p-8 rounded-3xl border shadow-2xl backdrop-blur-xl transition-all duration-500 ${
          theme === 'dark' ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <h2 className={`text-xl font-bold mb-6 urdu-font text-center ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            {isLogin ? 'خوش آمدید! لاگ ان کریں' : 'نیا اکاؤنٹ بنائیں'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mr-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                    theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  placeholder="اپنا نام لکھیں"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mr-2">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                  theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
                placeholder="example@mail.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mr-2">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                  theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/20 active:scale-[0.98] disabled:opacity-50 mt-4 flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <i className="fas fa-circle-notch fa-spin"></i>
              ) : (
                <>
                  <span className="urdu-font text-lg">{isLogin ? 'لاگ ان' : 'رجسٹریشن'}</span>
                  <i className="fas fa-arrow-left text-xs mr-2"></i>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 flex flex-col items-center">
            <p className="text-slate-500 text-[11px] mb-4 urdu-font">یا سوشل اکاؤنٹ کے ذریعے لاگ ان کریں</p>
            <div className="flex space-x-3 space-x-reverse">
              <button className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${theme === 'dark' ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}>
                <i className="fab fa-google text-slate-500"></i>
              </button>
              <button className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${theme === 'dark' ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}>
                <i className="fab fa-apple text-slate-500"></i>
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-500/10 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-emerald-500 text-xs font-bold hover:underline urdu-font"
            >
              {isLogin ? 'نیا اکاؤنٹ بنانا چاہتے ہیں؟ یہاں کلک کریں' : 'پہلے سے اکاؤنٹ موجود ہے؟ لاگ ان کریں'}
            </button>
          </div>
        </div>

        <p className="text-center mt-8 text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">
          &copy; {new Date().getFullYear()} Nur Tafseer AI • Secured Exegesis
        </p>
      </div>
    </div>
  );
};

export default Auth;

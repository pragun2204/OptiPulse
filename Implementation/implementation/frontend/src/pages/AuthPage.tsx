import React, { useState } from 'react';
import { NavTab } from '../types/health';

interface AuthPageProps {
  onNavigate: (tab: NavTab) => void;
  destination: NavTab;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onNavigate, destination }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('priyanshusaha21122005@gmail.com');
  const [password, setPassword] = useState('••••••••••');
  const [name, setName] = useState('Priyanshu Saha');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate(destination || 'dashboard');
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-7 bg-white rounded-3xl p-6 sm:p-10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100">
        <div>
          <h2 className="text-center text-xl sm:text-2xl font-extrabold text-[#111827] uppercase tracking-wider">
            {isLogin ? 'SIGN IN TO YOUR ACCOUNT' : 'CREATE YOUR ACCOUNT'}
          </h2>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 rounded-2xl bg-[#F5F7FA] border border-slate-200 text-xs sm:text-sm text-[#111827] font-medium outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 rounded-2xl bg-[#F5F7FA] border border-slate-200 text-xs sm:text-sm text-[#111827] font-medium outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                placeholder="priyanshusaha21122005@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 rounded-2xl bg-[#F5F7FA] border border-slate-200 text-xs sm:text-sm text-[#111827] font-medium outline-none focus:ring-2 focus:ring-[#007AFF]/30 tracking-widest"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-2xl text-xs sm:text-sm font-bold text-white bg-[#007AFF] hover:bg-blue-600 shadow-md shadow-[#007AFF]/25 transition-all duration-200 active:scale-[0.99]"
            >
              {isLogin ? 'Sign in' : 'Create Account'}
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-slate-500 font-medium">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="font-bold text-[#007AFF] hover:underline"
          >
            {isLogin ? 'Register now' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};

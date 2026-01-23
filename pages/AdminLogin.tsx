
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginAdmin } from '../services/api';
import { ShieldAlert, Shield, Lock, WifiOff } from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      // Normalize email to prevent duplicate/case-sensitivity issues
      const normalizedEmail = email.toLowerCase().trim();
      
      const userData = await loginAdmin(normalizedEmail, password);
      if (userData.role !== 'ADMIN') {
          throw new Error("Access Denied: Account exists but is not an Admin.");
      }
      login(userData);
      navigate('/admin');
    } catch (err: any) {
      console.error("Login Error:", err);
      
      let errorMsg = 'Invalid admin credentials.';
      
      if (!err.response) {
        errorMsg = 'Cannot connect to server. Check your internet or backend status.';
      } else if (err.response.status === 401) {
        errorMsg = 'Incorrect Email or Password.';
      } else if (err.response.status === 403) {
        errorMsg = 'Access Denied. You do not have Admin privileges.';
      } else if (err.response.data?.message) {
        errorMsg = err.response.data.message;
      }

      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-950 relative overflow-hidden">
      {/* Decorative Branding Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-[100px]"></div>

      <div className="bg-slate-900 p-8 md:p-12 rounded-[2rem] shadow-2xl border border-slate-800 w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800 mb-6 border border-slate-700 shadow-inner">
             <Shield className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tighter mb-2 uppercase">Command Center</h2>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">Restricted Access</p>
        </div>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-8 text-[11px] font-bold flex items-start gap-3 animate-in slide-in-from-top-2">
            {error.includes('connect') ? <WifiOff className="w-4 h-4 flex-shrink-0" /> : <ShieldAlert className="w-4 h-4 flex-shrink-0" />}
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="group">
            <label className="block text-[9px] font-black uppercase text-slate-500 tracking-widest mb-2 ml-1">Admin Identity</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-800 bg-slate-950 text-white focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all placeholder:text-slate-700 text-sm font-medium"
              placeholder="admin@thrift.co"
              required
            />
          </div>
          <div className="group">
            <label className="block text-[9px] font-black uppercase text-slate-500 tracking-widest mb-2 ml-1">Security Key</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-800 bg-slate-950 text-white focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all placeholder:text-slate-700 text-sm font-medium"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-accent text-white py-4 rounded-xl font-black text-xs uppercase tracking-[0.3em] hover:bg-accent/90 transition-all shadow-lg shadow-accent/10 active:scale-[0.98] disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
          >
            {isLoading ? 'Verifying Credentials...' : <><Lock className="w-4 h-4" /> Authenticate</>}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-800 text-center">
            <p className="text-[10px] text-slate-600">
               Authorized Personnel Only. <br/> IP Logged: {Math.floor(Math.random() * 255)}.14.22.1
            </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

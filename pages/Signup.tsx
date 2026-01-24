
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/api';
import { AlertCircle, UserPlus, Lock, Mail, User } from 'lucide-react';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Basic validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      const userData = await registerUser(name, email, password);
      login(userData);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 bg-white relative overflow-hidden">
      {/* Decorative Branding Elements */}
      <div className="absolute top-1/4 -right-20 w-72 h-72 bg-accent/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 -left-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>

      <div className="bg-white/80 backdrop-blur-xl p-8 md:p-12 rounded-[3.5rem] shadow-2xl shadow-black/[0.03] w-full max-w-md border border-gray-100 relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-5xl font-black text-primary tracking-tighter mb-3 uppercase">THRIFT.CO<span className="text-accent">.</span></h2>
          <div className="inline-block px-4 py-1 bg-gray-50 rounded-full border border-gray-100">
            <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.3em]">Join The Archive</p>
          </div>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl mb-8 text-[11px] font-bold flex items-start gap-3 animate-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="group">
            <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2 ml-1 transition-colors group-focus-within:text-accent">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 transition-colors group-focus-within:text-primary" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-accent/5 focus:border-accent outline-none transition-all placeholder:text-gray-300 text-sm font-medium"
                placeholder="e.g. Jane Doe"
                required
              />
            </div>
          </div>
          
          <div className="group">
            <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2 ml-1 transition-colors group-focus-within:text-accent">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 transition-colors group-focus-within:text-primary" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-accent/5 focus:border-accent outline-none transition-all placeholder:text-gray-300 text-sm font-medium"
                placeholder="e.g. curator@thrift.co"
                required
              />
            </div>
          </div>

          <div className="group">
            <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2 ml-1 transition-colors group-focus-within:text-accent">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 transition-colors group-focus-within:text-primary" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-accent/5 focus:border-accent outline-none transition-all placeholder:text-gray-300 text-sm font-medium"
                placeholder="Minimum 6 characters"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.3em] hover:bg-accent transition-all shadow-xl shadow-primary/10 active:scale-[0.98] disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
          >
            {isLoading ? 'Creating Account...' : <><UserPlus className="w-4 h-4" /> Register Access</>}
          </button>
        </form>

        <p className="mt-8 text-center text-xs font-medium text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-bold hover:text-accent transition-colors">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;

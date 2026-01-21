
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser, loginWithGoogle } from '../services/api';
import { AlertCircle, User as UserIcon, Lock, ArrowRight } from 'lucide-react';
import { GOOGLE_CLIENT_ID, USE_MOCK_API } from '../utils/constants';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const isMockGoogle = USE_MOCK_API || GOOGLE_CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID';

  useEffect(() => {
    if (!isMockGoogle && (window as any).google) {
      try {
        (window as any).google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse
        });
        (window as any).google.accounts.id.renderButton(
          document.getElementById("google-btn"),
          { theme: "outline", size: "large", width: "100%", text: "continue_with" }
        );
      } catch (e) {
        console.error("Google Sign-In initialization error:", e);
      }
    }
  }, [isMockGoogle]);

  const handleGoogleResponse = async (response: any) => {
    try {
      setIsLoading(true);
      setError('');
      const userData = await loginWithGoogle(response.credential);
      login(userData);
      navigate('/');
    } catch (err) {
      console.error(err);
      setError('Google secure authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMockGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setError('');
      await new Promise(resolve => setTimeout(resolve, 800));
      const userData = await loginWithGoogle("mock_google_token_" + Date.now());
      login(userData);
      navigate('/');
    } catch (err) {
      setError('Mock Google authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (type: 'USER' | 'ADMIN') => {
    setIsLoading(true);
    setError('');
    const demoCreds = type === 'ADMIN' 
      ? { e: 'admin@shop.com', p: 'admin' }
      : { e: 'user@shop.com', p: 'user' };
    
    setEmail(demoCreds.e);
    setPassword(demoCreds.p);
    
    try {
      const userData = await loginUser(demoCreds.e, demoCreds.p);
      login(userData);
      navigate(userData.role === 'ADMIN' ? '/admin' : '/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Demo authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const userData = await loginUser(email, password);
      login(userData);
      navigate(userData.role === 'ADMIN' ? '/admin' : '/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4 relative">
      <div className="w-full max-w-md space-y-12">
        <div className="text-center">
          <h2 className="text-4xl font-black text-black tracking-tighter mb-2 uppercase">Welcome Back</h2>
          <p className="text-gray-400 font-serif italic">Enter the archive portal.</p>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-none text-xs font-bold flex items-center gap-3">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
           {isMockGoogle ? (
             <button 
               onClick={handleMockGoogleLogin}
               disabled={isLoading}
               className="w-full flex items-center justify-center gap-3 bg-white border border-black text-black py-4 hover:bg-gray-50 transition-colors uppercase text-[10px] font-bold tracking-widest"
             >
               Continue with Google (Test)
             </button>
           ) : (
             <div id="google-btn" className="w-full"></div>
           )}
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <div className="relative flex justify-center text-[10px]"><span className="px-2 bg-white text-gray-300 uppercase tracking-widest font-bold">Or</span></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 bg-gray-50 border-b-2 border-transparent focus:border-black outline-none transition-all placeholder:text-gray-300 text-sm font-medium"
              placeholder="e.g. curator@thrift.co"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 bg-gray-50 border-b-2 border-transparent focus:border-black outline-none transition-all placeholder:text-gray-300 text-sm font-medium"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-black text-white py-5 font-black text-xs uppercase tracking-[0.25em] hover:bg-gray-800 transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {isLoading ? 'Processing...' : <span className="flex items-center gap-2">Enter <ArrowRight className="w-4 h-4"/></span>}
          </button>
        </form>

        <p className="text-center text-xs text-gray-500">
          New here?{' '}
          <Link to="/signup" className="text-black font-bold underline decoration-1 underline-offset-4 hover:text-gray-600 transition-colors">
            Request Access
          </Link>
        </p>

        {/* Demo Fast-Access */}
        <div className="pt-8 border-t border-gray-100">
            <p className="text-center text-[9px] font-black uppercase text-gray-300 tracking-widest mb-4">Demo Accounts</p>
            <div className="grid grid-cols-2 gap-4">
            <button 
                onClick={() => handleDemoLogin('USER')}
                className="py-3 border border-gray-100 hover:border-black transition-colors text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-black"
            >
                Collector Demo
            </button>
            <button 
                onClick={() => handleDemoLogin('ADMIN')}
                className="py-3 border border-gray-100 hover:border-black transition-colors text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-black"
            >
                Admin Demo
            </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

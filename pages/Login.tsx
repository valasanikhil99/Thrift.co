
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser, loginWithGoogle } from '../services/api';
import { AlertCircle, ShieldCheck, User as UserIcon, Lock } from 'lucide-react';
import { GOOGLE_CLIENT_ID, USE_MOCK_API } from '../utils/constants';

const Login = () => {
  const [email, setEmail] = useState('user@shop.com');
  const [password, setPassword] = useState('user');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  // Detect if we should use the Mock Google button to avoid 401 errors
  // We use mock if explicitly enabled OR if the developer hasn't replaced the placeholder ID yet
  const isMockGoogle = USE_MOCK_API || GOOGLE_CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID';

  useEffect(() => {
    // Only initialize real Google Sign-In if we have a real Client ID and we are not in mock mode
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
      // Send token to backend for verification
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

  // Simulates a Google Login for testing purposes
  const handleMockGoogleLogin = async () => {
    try {
      setIsLoading(true);
      setError('');
      // Simulate network delay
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
    
    try {
      const userData = await loginUser(demoCreds.e, demoCreds.p);
      login(userData);
      navigate(userData.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      setError('Demo authentication failed.');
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
    } catch (err) {
      setError('Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 bg-white relative overflow-hidden">
      {/* Decorative Branding Elements */}
      <div className="absolute top-1/4 -left-20 w-72 h-72 bg-accent/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 -right-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>

      <div className="bg-white/80 backdrop-blur-xl p-8 md:p-12 rounded-[3.5rem] shadow-2xl shadow-black/[0.03] w-full max-w-md border border-gray-100 relative z-10">
        <div className="text-center mb-10">
          <h2 className="text-5xl font-black text-primary tracking-tighter mb-3 uppercase">THRIFT.CO<span className="text-accent">.</span></h2>
          <div className="inline-block px-4 py-1 bg-gray-50 rounded-full border border-gray-100">
            <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.3em]">Secure Archive Portal</p>
          </div>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl mb-8 text-[11px] font-bold flex items-start gap-3 animate-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4 mb-6">
           {isMockGoogle ? (
             <button 
               onClick={handleMockGoogleLogin}
               disabled={isLoading}
               className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 rounded-lg p-2.5 hover:bg-gray-50 transition-colors shadow-sm group"
             >
               <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 opacity-80 group-hover:opacity-100 transition-opacity" alt="Google" />
               <span className="text-sm font-medium text-gray-700">Continue with Google (Test Mode)</span>
             </button>
           ) : (
             <div id="google-btn" className="w-full flex justify-center"></div>
           )}
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <div className="relative flex justify-center text-[9px]"><span className="px-2 bg-white text-gray-300 uppercase tracking-widest font-black">Or continue with email</span></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="group">
            <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2 ml-1 transition-colors group-focus-within:text-accent">Collector Email</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-accent/5 focus:border-accent outline-none transition-all placeholder:text-gray-300 text-sm font-medium"
                placeholder="e.g. curator@thrift.co"
                required
              />
            </div>
          </div>
          <div className="group">
            <label className="block text-[9px] font-black uppercase text-gray-400 tracking-widest mb-2 ml-1 transition-colors group-focus-within:text-accent">Access Key</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:ring-4 focus:ring-accent/5 focus:border-accent outline-none transition-all placeholder:text-gray-300 text-sm font-medium"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.3em] hover:bg-accent transition-all shadow-xl shadow-primary/10 active:scale-[0.98] disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
          >
            {isLoading ? 'Decrypting Access...' : <><Lock className="w-4 h-4" /> Authenticate</>}
          </button>
        </form>

        <div className="relative my-10">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <div className="relative flex justify-center text-[9px]"><span className="px-4 bg-white text-gray-300 uppercase tracking-[0.4em] font-black">Fast Entry</span></div>
        </div>

        {/* Demo Fast-Access */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => handleDemoLogin('USER')}
            disabled={isLoading}
            className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-3xl border border-gray-100 hover:border-accent/30 hover:bg-white transition-all group"
          >
            <div className="p-2 bg-white rounded-xl border border-gray-100 shadow-sm group-hover:bg-accent group-hover:text-white transition-colors">
              <UserIcon className="w-5 h-5" />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 group-hover:text-primary">Collector</span>
          </button>
          <button 
            onClick={() => handleDemoLogin('ADMIN')}
            disabled={isLoading}
            className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-3xl border border-gray-100 hover:border-accent/30 hover:bg-white transition-all group"
          >
            <div className="p-2 bg-white rounded-xl border border-gray-100 shadow-sm group-hover:bg-accent group-hover:text-white transition-colors">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 group-hover:text-primary">Curator</span>
          </button>
        </div>

        <p className="mt-10 text-center text-[9px] text-gray-300 font-bold uppercase tracking-widest leading-relaxed">
          &copy; 2024 THRIFT.CO ARCHIVE SYSTEM <br/>
          PRIVACY PROTECTED ENTRANCE
        </p>
      </div>
    </div>
  );
};

export default Login;

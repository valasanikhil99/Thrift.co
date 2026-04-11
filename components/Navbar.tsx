
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, User, LogOut, Package, ShieldCheck, Search, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const isHome = location.pathname === '/';

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/90 backdrop-blur-xl border-b border-gray-100 py-2' : 'bg-transparent py-6'}`}>
      <div className="max-w-[1800px] mx-auto px-6 lg:px-12">
        <div className="flex justify-between items-center h-16">
          
          <div className="flex items-center gap-12">
            <Link to="/" className={`text-2xl font-black tracking-tighter hover:opacity-80 transition-opacity ${scrolled || !isHome ? 'text-black' : 'text-white'}`}>
              THRIFT<span className="font-serif italic font-normal">.CO</span>
            </Link>
            
            <div className="hidden lg:flex items-center gap-8">
              {['New Drops', 'The Archive', 'Series', 'Journal'].map(link => (
                <Link key={link} to="/" className={`text-[10px] font-bold uppercase tracking-[0.25em] relative group transition-colors ${scrolled || !isHome ? 'text-gray-500 hover:text-black' : 'text-white/70 hover:text-white'}`}>
                  {link}
                  <span className={`absolute -bottom-1 left-0 w-0 h-px transition-all duration-300 group-hover:w-full ${scrolled || !isHome ? 'bg-black' : 'bg-white'}`}></span>
                </Link>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className={`hidden md:flex items-center transition-colors rounded-full px-4 py-2 border w-64 ${scrolled || !isHome ? 'bg-gray-100/50 border-transparent hover:bg-white hover:border-gray-200 focus-within:bg-white focus-within:border-black' : 'bg-white/10 border-white/10 hover:bg-white/20 text-white'}`}>
              <Search className={`w-3.5 h-3.5 ${scrolled || !isHome ? 'text-gray-400' : 'text-white/70'}`} />
              <input 
                placeholder="SEARCH ARCHIVES" 
                aria-label="Search"
                className={`bg-transparent border-none outline-none text-[10px] font-bold uppercase tracking-widest px-3 w-full placeholder:text-current opacity-70 focus:opacity-100 ${scrolled || !isHome ? 'text-black' : 'text-white'}`}
              />
            </div>

            <div className="flex items-center gap-6">
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className={`hidden lg:flex transition-colors items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${scrolled || !isHome ? 'text-gray-500 hover:text-black' : 'text-white/70 hover:text-white'}`}>
                  <ShieldCheck className="w-4 h-4" /> Admin
                </Link>
              )}

              <Link to="/cart" aria-label="Shopping Cart" className={`relative transition-colors p-1 ${scrolled || !isHome ? 'text-black hover:opacity-70' : 'text-white hover:opacity-70'}`}>
                <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
                {cartCount > 0 && (
                  <span className={`absolute -top-1 -right-1 text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center ${scrolled || !isHome ? 'bg-black text-white' : 'bg-white text-black'}`}>
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className={`flex items-center gap-6 pl-6 border-l ${scrolled || !isHome ? 'border-gray-200' : 'border-white/20'}`}>
                  <Link to="/orders" aria-label="My Orders" className={`transition-colors ${scrolled || !isHome ? 'text-gray-500 hover:text-black' : 'text-white/70 hover:text-white'}`} title="My Orders">
                    <Package className="w-5 h-5 stroke-[1.5]" />
                  </Link>
                  <button onClick={handleLogout} aria-label="Logout" className={`transition-colors ${scrolled || !isHome ? 'text-gray-500 hover:text-red-500' : 'text-white/70 hover:text-red-400'}`} title="Logout">
                    <LogOut className="w-5 h-5 stroke-[1.5]" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 hover:scale-105 ${scrolled || !isHome ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}`}>
                   Sign In
                </Link>
              )}
            </div>
            
            <button 
              className={`lg:hidden p-2 ${scrolled || !isHome ? 'text-black' : 'text-white'}`} 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close Menu" : "Open Menu"}
            >
              {mobileMenuOpen ? <X className="w-6 h-6 stroke-[1.5]" /> : <Menu className="w-6 h-6 stroke-[1.5]" />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

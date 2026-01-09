
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, User, LogOut, Package, ShieldCheck, Search, Menu } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="bg-white/80 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-[1600px] mx-auto px-6">
        <div className="flex justify-between h-20 items-center">
          
          <div className="flex items-center gap-10">
            <Link to="/" className="text-3xl font-black text-primary tracking-tighter">
              THRIFT.CO<span className="text-accent">.</span>
            </Link>
            
            <div className="hidden lg:flex items-center space-x-8">
              {['New Drops', 'The Archive', 'Series', 'Journal'].map(link => (
                <Link key={link} to="/" className="text-[10px] font-black text-gray-400 hover:text-primary transition uppercase tracking-[0.3em]">
                  {link}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-8">
            <div className="hidden md:flex items-center bg-gray-50 rounded-full px-4 py-2 border border-gray-100 group focus-within:border-accent transition-all">
              <Search className="w-4 h-4 text-gray-400" />
              <input 
                placeholder="Search Archives..." 
                className="bg-transparent border-none outline-none text-[10px] font-black uppercase tracking-widest px-3 w-40"
              />
            </div>

            <div className="flex items-center gap-6">
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="text-gray-600 hover:text-accent transition flex items-center gap-1 text-[10px] font-black uppercase tracking-widest">
                  <ShieldCheck className="w-4 h-4" /> Admin
                </Link>
              )}

              <Link to="/cart" className="relative text-gray-600 hover:text-primary transition p-2">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="flex items-center gap-6">
                  <Link to="/orders" className="text-gray-600 hover:text-primary transition">
                    <Package className="w-5 h-5" />
                  </Link>
                  <button onClick={handleLogout} className="text-gray-600 hover:text-red-500 transition">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-accent transition-all shadow-xl shadow-primary/10">
                   Enter Archive
                </Link>
              )}
            </div>
            
            <button className="lg:hidden p-2">
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

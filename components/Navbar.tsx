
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
    <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 transition-all duration-300">
      <div className="max-w-[1800px] mx-auto px-6 lg:px-12">
        <div className="flex justify-between h-20 items-center">
          
          <div className="flex items-center gap-12">
            <Link to="/" className="text-2xl font-black text-primary tracking-tighter hover:opacity-80 transition-opacity">
              THRIFT.CO<span className="text-accent">.</span>
            </Link>
            
            <div className="hidden lg:flex items-center gap-8">
              {['New Drops', 'The Archive', 'Series', 'Journal'].map(link => (
                <Link key={link} to="/" className="text-[10px] font-black text-gray-500 hover:text-primary transition-colors uppercase tracking-[0.25em] relative group">
                  {link}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-accent transition-all duration-300 group-hover:w-full"></span>
                </Link>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center bg-gray-50/80 hover:bg-gray-100 transition-colors rounded-full px-4 py-2 border border-transparent focus-within:border-gray-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-gray-100/50 w-64">
              <Search className="w-3.5 h-3.5 text-gray-400" />
              <input 
                placeholder="SEARCH ARCHIVES" 
                className="bg-transparent border-none outline-none text-[10px] font-bold text-gray-700 placeholder:text-gray-400 uppercase tracking-widest px-3 w-full"
              />
            </div>

            <div className="flex items-center gap-6">
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="hidden lg:flex text-gray-500 hover:text-accent transition-colors items-center gap-1.5 text-[10px] font-black uppercase tracking-widest">
                  <ShieldCheck className="w-4 h-4" /> Admin
                </Link>
              )}

              <Link to="/cart" className="relative text-gray-800 hover:text-accent transition-colors p-1">
                <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="flex items-center gap-6 pl-6 border-l border-gray-100">
                  <Link to="/orders" className="text-gray-500 hover:text-primary transition-colors" title="My Orders">
                    <Package className="w-5 h-5 stroke-[1.5]" />
                  </Link>
                  <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors" title="Logout">
                    <LogOut className="w-5 h-5 stroke-[1.5]" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-accent hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 active:scale-95">
                   Enter Archive
                </Link>
              )}
            </div>
            
            <button className="lg:hidden p-2 text-gray-800">
              <Menu className="w-6 h-6 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

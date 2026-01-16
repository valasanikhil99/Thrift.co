import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';
import OrderHistory from './pages/OrderHistory';
import ProtectedRoute from './components/ProtectedRoute';
import AIStylist from './components/AIStylist';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow bg-white">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                
                {/* Dedicated Admin Login */}
                <Route path="/admin/login" element={<AdminLogin />} />

                <Route path="/checkout" element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                } />

                <Route path="/orders" element={
                  <ProtectedRoute>
                    <OrderHistory />
                  </ProtectedRoute>
                } />
                
                <Route path="/admin" element={
                  <ProtectedRoute adminOnly>
                    <Admin />
                  </ProtectedRoute>
                } />
              </Routes>
            </main>
            
            {/* AI Stylist Widget - Available on all pages */}
            <AIStylist />

            <footer className="bg-primary text-white py-20 mt-auto">
              <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 text-center md:text-left">
                <div className="md:col-span-2">
                  <h3 className="text-3xl font-black tracking-tighter mb-6 uppercase">THRIFT.CO<span className="text-accent">.</span></h3>
                  <p className="text-gray-400 text-sm font-medium leading-relaxed max-w-sm mx-auto md:mx-0">
                    The ultimate archive for premium vintage curation. We specialize in rare 1-of-1 finds, luxury streetwear, and historic garments. Hand-verified authenticity for every piece.
                  </p>
                </div>
                <div>
                  <h4 className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-8">Navigation</h4>
                  <ul className="space-y-4 text-xs font-bold text-white/60 uppercase tracking-widest">
                    <li className="hover:text-white transition-colors cursor-pointer">Archive Collection</li>
                    <li className="hover:text-white transition-colors cursor-pointer">New Arrivals</li>
                    <li className="hover:text-white transition-colors cursor-pointer">Best Sellers</li>
                    <li className="hover:text-white transition-colors cursor-pointer">The Journal</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-8">Client Care</h4>
                  <ul className="space-y-4 text-xs font-bold text-white/60 uppercase tracking-widest">
                    <li className="hover:text-white transition-colors cursor-pointer">Order Tracking</li>
                    <li className="hover:text-white transition-colors cursor-pointer">Shipping Info</li>
                    <li className="hover:text-white transition-colors cursor-pointer">Returns Portal</li>
                    <li className="hover:text-white transition-colors cursor-pointer">Contact Us</li>
                  </ul>
                </div>
              </div>
              <div className="max-w-7xl mx-auto px-4 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-600">
                  &copy; 2024 THRIFT.CO. ALL RIGHTS RESERVED.
                </p>
                <div className="flex gap-8 text-[9px] font-black text-gray-600 uppercase tracking-widest">
                  <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
                  <span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span>
                  <span className="hover:text-white transition-colors cursor-pointer">Cookie Settings</span>
                </div>
              </div>
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
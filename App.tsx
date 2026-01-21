
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AIStylist from './components/AIStylist';

// Lazy Load Pages to reduce Main Bundle size
const Home = lazy(() => import('./pages/Home'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Cart = lazy(() => import('./pages/Cart'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Admin = lazy(() => import('./pages/Admin'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));
const Contact = lazy(() => import('./pages/Contact'));
const PrivacyPolicy = lazy(() => import('./pages/LegalPages').then(module => ({ default: module.PrivacyPolicy })));
const RefundPolicy = lazy(() => import('./pages/LegalPages').then(module => ({ default: module.RefundPolicy })));
const TermsConditions = lazy(() => import('./pages/LegalPages').then(module => ({ default: module.TermsConditions })));
const ShippingPolicy = lazy(() => import('./pages/LegalPages').then(module => ({ default: module.ShippingPolicy })));

// Loading Component for Suspense
const PageLoader = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center">
    <div className="w-px h-16 bg-gradient-to-b from-transparent via-black to-transparent animate-pulse"></div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow bg-white">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/product/:id" element={<ProductDetails />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  
                  {/* Legal Routes */}
                  <Route path="/contact-us" element={<Contact />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/refund-policy" element={<RefundPolicy />} />
                  <Route path="/terms-conditions" element={<TermsConditions />} />
                  <Route path="/shipping-policy" element={<ShippingPolicy />} />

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
              </Suspense>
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
                    <li className="hover:text-white transition-colors cursor-pointer"><Link to="/">Archive Collection</Link></li>
                    <li className="hover:text-white transition-colors cursor-pointer"><Link to="/">New Arrivals</Link></li>
                    <li className="hover:text-white transition-colors cursor-pointer"><Link to="/cart">My Bag</Link></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-accent text-[10px] font-black uppercase tracking-[0.4em] mb-8">Client Care</h4>
                  <ul className="space-y-4 text-xs font-bold text-white/60 uppercase tracking-widest">
                    <li className="hover:text-white transition-colors cursor-pointer"><Link to="/orders">Order Tracking</Link></li>
                    <li className="hover:text-white transition-colors cursor-pointer"><Link to="/shipping-policy">Shipping Info</Link></li>
                    <li className="hover:text-white transition-colors cursor-pointer"><Link to="/refund-policy">Returns & Refunds</Link></li>
                    <li className="hover:text-white transition-colors cursor-pointer"><Link to="/contact-us">Contact Us</Link></li>
                  </ul>
                </div>
              </div>
              <div className="max-w-7xl mx-auto px-4 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-600">
                  &copy; 2024 THRIFT.CO. ALL RIGHTS RESERVED.
                </p>
                <div className="flex gap-8 text-[9px] font-black text-gray-600 uppercase tracking-widest">
                  <Link to="/privacy-policy" className="hover:text-white transition-colors cursor-pointer">Privacy Policy</Link>
                  <Link to="/terms-conditions" className="hover:text-white transition-colors cursor-pointer">Terms of Service</Link>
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

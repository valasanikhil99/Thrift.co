
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createRazorpayOrder, verifyAndCreateOrder } from '../services/api';
import { ShippingAddress } from '../types';
import { CURRENCY, COMPANY_NAME, USE_MOCK_API, RAZORPAY_KEY_ID } from '../utils/constants';
import { ShieldCheck, Smartphone } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const Checkout = () => {
  const { items, totalAmount: cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState<ShippingAddress>({
    name: user?.name || '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert("Please login first");
    
    setLoading(true);
    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert("Failed to load payment gateway.");
        setLoading(false);
        return;
      }

      // 1. Create Order (Server calculates price)
      // The backend returns 'amount' in paise (integer) and the correct 'keyId'
      const orderData = await createRazorpayOrder(items);
      
      const options: any = {
        key: USE_MOCK_API ? RAZORPAY_KEY_ID : orderData.keyId, // USE KEY FROM BACKEND RESPONSE OR MOCK
        amount: orderData.amount, 
        currency: CURRENCY,
        name: COMPANY_NAME,
        description: `Order #${orderData.id.slice(-6)}`,
        
        handler: async function (response: any) {
          try {
            // 2. Verify & Create Order
            await verifyAndCreateOrder(
              {
                razorpay_order_id: response.razorpay_order_id || `mock_order_${Date.now()}`,
                razorpay_payment_id: response.razorpay_payment_id || `mock_payment_${Date.now()}`,
                razorpay_signature: response.razorpay_signature || 'mock_signature'
              },
              {
                userId: user._id,
                userName: user.name,
                userEmail: user.email,
                items,
                shippingAddress: address,
                // We use the verified amount from the server response, normalized back to currency units
                totalAmount: orderData.amount / 100, 
              }
            );

            clearCart();
            setTimeout(() => {
              navigate('/orders');
            }, 500);

          } catch (err: any) {
            console.error("Order verification failed", err);
            alert(`Payment succeeded but order creation failed: ${err.message}`);
          }
        },
        prefill: {
          name: address.name,
          email: user.email,
          contact: address.phone
        },
        theme: {
          color: "#0a0a0a"
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      if (!USE_MOCK_API) {
        options.order_id = orderData.id; // Critical for binding payment to order, omit in mock
      }

      const rzp1 = new window.Razorpay(options);
      rzp1.on('payment.failed', function (response: any){
          alert(`Payment Failed: ${response.error.description}`);
          setLoading(false);
      });
      rzp1.open();

    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Error initiating payment');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 relative">
      {loading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="font-black uppercase tracking-widest text-sm">Processing Secure Payment</p>
          <p className="text-[10px] text-gray-400 mt-2">Do not refresh or close this window</p>
        </div>
      )}
      <h1 className="text-3xl font-bold mb-8 text-center uppercase tracking-tighter">Secure Checkout</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <form onSubmit={handlePayment} className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-sm font-black uppercase text-gray-400 tracking-widest mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Shipping Details
            </h2>
            <div className="space-y-4">
              <input required name="name" placeholder="Full Name" value={address.name} onChange={handleInputChange} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium" />
              <input required name="phone" placeholder="Phone Number" value={address.phone} onChange={handleInputChange} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium" />
              <input required name="addressLine" placeholder="Address Line" value={address.addressLine} onChange={handleInputChange} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium" />
              <div className="grid grid-cols-2 gap-4">
                <input required name="city" placeholder="City" value={address.city} onChange={handleInputChange} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium" />
                <input required name="state" placeholder="State" value={address.state} onChange={handleInputChange} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium" />
              </div>
              <input required name="pincode" placeholder="Pincode" value={address.pincode} onChange={handleInputChange} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-sm font-black uppercase text-gray-400 tracking-widest mb-4 flex items-center gap-2">
              <Smartphone className="w-4 h-4" /> Payment Method
            </h2>
             <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 mb-4">
               <p className="text-xs font-bold text-gray-700">UPI / Cards / Netbanking</p>
               <p className="text-[10px] text-gray-400 font-medium">Secured by Razorpay</p>
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-accent transition-all shadow-xl shadow-primary/20 disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {loading ? 'Processing...' : `Pay ₹${cartTotal.toLocaleString()}`}
          </button>
        </form>

        <div className="h-fit">
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 sticky top-24">
            <h2 className="text-sm font-black uppercase text-gray-400 tracking-widest mb-6">Order Review</h2>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2 mb-6 custom-scrollbar">
              {items.map(item => (
                <div key={item.productId + item.size} className="flex gap-4 bg-white p-3 rounded-xl border border-gray-100">
                  <img 
                    src={item.image} 
                    className="w-14 h-16 object-cover rounded-lg" 
                    alt={item.name}
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <p className="font-bold text-sm text-gray-900 line-clamp-1">{item.name}</p>
                    <p className="text-[10px] font-black uppercase text-gray-400 mt-1">Size: {item.size} | Qty: {item.quantity}</p>
                    <p className="text-xs font-bold text-gray-900 mt-1">₹{item.price.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
              <span className="text-sm font-medium text-gray-500">Total Amount</span>
              <span className="text-xl font-black text-primary">₹{cartTotal.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

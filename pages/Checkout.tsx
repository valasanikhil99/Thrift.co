
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createRazorpayOrder, verifyPayment, createOrder } from '../services/api';
import { ShippingAddress } from '../types';
import { RAZORPAY_KEY_ID, CURRENCY, COMPANY_NAME, USE_MOCK_API } from '../utils/constants';
import { ShieldCheck, Smartphone, CreditCard as CreditCardIcon } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const Checkout = () => {
  const { items, totalAmount, clearCart } = useCart();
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
      // 0. Ensure SDK is loaded
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert("Failed to load payment gateway. Please check internet connection.");
        setLoading(false);
        return;
      }

      // 1. Create Order on Backend (Get Order ID)
      const orderData = await createRazorpayOrder(totalAmount);
      
      const options: any = {
        key: RAZORPAY_KEY_ID, 
        amount: orderData.amount,
        currency: CURRENCY,
        name: COMPANY_NAME,
        description: `Order #${orderData.id.slice(-6)}`,
        image: "https://ui-avatars.com/api/?name=Thrift+Co&background=0a0a0a&color=fff",
        // Note: In Real Mode, order_id is mandatory. 
        // In Mock Mode, we omit it because our mock ID won't match the Real Key on Razorpay's server.
        ...(USE_MOCK_API ? {} : { order_id: orderData.id }),
        handler: async function (response: any) {
          // 2. On Success, Verify Payment & Save Order
          try {
            const verificationPayload = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            };

            const isVerified = await verifyPayment(verificationPayload);

            if (isVerified) {
              await createOrder({
                userId: user._id,
                userName: user.name,
                userEmail: user.email,
                items,
                shippingAddress: address,
                totalAmount,
                paymentDetails: {
                  razorpayOrderId: response.razorpay_order_id || `demo_oid_${Date.now()}`,
                  paymentMethod: 'Razorpay',
                  status: 'SUCCESS'
                }
              });
              clearCart();
              // Small delay to ensure alert is seen
              setTimeout(() => {
                alert('Payment Successful! Order Placed.');
                navigate('/orders');
              }, 100);
            } else {
              alert('Payment verification failed. Please contact support.');
            }
          } catch (err) {
            console.error("Order creation failed", err);
            alert("Payment successful but order creation failed. Please contact support.");
          }
        },
        prefill: {
          name: address.name,
          email: user.email,
          contact: address.phone // Critical for UPI Intent on mobile
        },
        notes: {
          address: `${address.addressLine}, ${address.city}`
        },
        theme: {
          color: "#0a0a0a", // Primary brand color
          backdrop_color: "#FFFFFF"
        },
        // Configuration to prioritize UPI
        config: {
          display: {
            blocks: {
              banks: {
                name: "Pay via UPI / Cards",
                instruments: [
                  {
                    method: "upi"
                  },
                  {
                    method: "card"
                  },
                  {
                    method: "netbanking"
                  }
                ],
              },
            },
            sequence: ["block.banks"],
            preferences: {
              show_default_blocks: false,
            },
          },
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      // Handle Mock/Demo Mode explicitly for smooth preview
      const rzp1 = new window.Razorpay(options);
      rzp1.on('payment.failed', function (response: any){
          alert(`Payment Failed: ${response.error.description}`);
          setLoading(false);
      });
      rzp1.open();

    } catch (err) {
      console.error(err);
      alert('Error initiating payment');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8 text-center uppercase tracking-tighter">Secure Checkout</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <form onSubmit={handlePayment} className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-sm font-black uppercase text-gray-400 tracking-widest mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Shipping Details
            </h2>
            <div className="space-y-4">
              <input required name="name" placeholder="Full Name" value={address.name} onChange={handleInputChange} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium" />
              <input required name="phone" placeholder="Phone Number (Required for UPI)" value={address.phone} onChange={handleInputChange} className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-accent/20 transition-all text-sm font-medium" />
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
               <div className="flex items-center gap-3 mb-3">
                 <div className="flex -space-x-2">
                    <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center p-1 shadow-sm z-30">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Google_Pay_Logo.svg/1200px-Google_Pay_Logo.svg.png" alt="GPay" className="w-full h-full object-contain" />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center p-1 shadow-sm z-20">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/PhonePe_Logo.svg/2560px-PhonePe_Logo.svg.png" alt="PhonePe" className="w-full h-full object-contain" />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center p-1 shadow-sm z-10">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/2/24/Paytm_Logo_%28standalone%29.svg" alt="Paytm" className="w-full h-full object-contain" />
                    </div>
                 </div>
                 <span className="text-xs font-bold text-gray-700">UPI / QR Code</span>
               </div>
               <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
                 Pay instantly via Google Pay, PhonePe, Paytm or any UPI app.
                 Click Pay below to select your preferred app.
               </p>
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-accent transition-all shadow-xl shadow-primary/20 disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {loading ? 'Processing Securely...' : `Pay ₹${totalAmount.toLocaleString()}`}
          </button>
          
          <p className="text-center text-[10px] text-gray-400 font-medium">
            <ShieldCheck className="w-3 h-3 inline mr-1" />
            Verified by Razorpay. 100% Secure Transaction.
          </p>
        </form>

        <div className="h-fit">
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 sticky top-24">
            <h2 className="text-sm font-black uppercase text-gray-400 tracking-widest mb-6">Order Review</h2>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2 mb-6 custom-scrollbar">
              {items.map(item => (
                <div key={item.productId + item.size} className="flex gap-4 bg-white p-3 rounded-xl border border-gray-100">
                  <img src={item.image} className="w-14 h-16 object-cover rounded-lg" alt={item.name}/>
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
              <span className="text-xl font-black text-primary">₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

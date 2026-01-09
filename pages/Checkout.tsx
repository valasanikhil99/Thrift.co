import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createRazorpayOrder, verifyPayment, createOrder } from '../services/api';
import { ShippingAddress } from '../types';
import { RAZORPAY_KEY_ID, CURRENCY, COMPANY_NAME, USE_MOCK_API } from '../utils/constants';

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
        description: "Premium Clothing Purchase",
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
              alert('Payment Successful! Order Placed.');
              navigate('/');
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
          contact: address.phone
        },
        theme: {
          color: "#d4af37"
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      // Handle Mock/Demo Mode explicitly for smooth preview
      // If we have a real key but no backend, the logic above (omitting order_id) allows the popup to open.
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
      <h1 className="text-3xl font-bold mb-8 text-center">Checkout</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <form onSubmit={handlePayment} className="space-y-4">
          <h2 className="text-xl font-semibold mb-4">Shipping Details</h2>
          <input required name="name" placeholder="Full Name" value={address.name} onChange={handleInputChange} className="w-full p-3 border rounded-lg" />
          <input required name="phone" placeholder="Phone Number" value={address.phone} onChange={handleInputChange} className="w-full p-3 border rounded-lg" />
          <input required name="addressLine" placeholder="Address Line" value={address.addressLine} onChange={handleInputChange} className="w-full p-3 border rounded-lg" />
          <div className="grid grid-cols-2 gap-4">
            <input required name="city" placeholder="City" value={address.city} onChange={handleInputChange} className="w-full p-3 border rounded-lg" />
            <input required name="state" placeholder="State" value={address.state} onChange={handleInputChange} className="w-full p-3 border rounded-lg" />
          </div>
          <input required name="pincode" placeholder="Pincode" value={address.pincode} onChange={handleInputChange} className="w-full p-3 border rounded-lg" />
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition mt-6 disabled:opacity-70"
          >
            {loading ? 'Processing...' : `Pay ₹${totalAmount.toLocaleString()}`}
          </button>
        </form>

        <div className="bg-gray-50 p-6 rounded-xl h-fit">
          <h2 className="text-xl font-semibold mb-4">Order Review</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {items.map(item => (
              <div key={item.productId + item.size} className="flex gap-4">
                <img src={item.image} className="w-16 h-20 object-cover rounded" alt={item.name}/>
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">Size: {item.size} | Qty: {item.quantity}</p>
                  <p className="text-sm font-semibold">₹{item.price}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t mt-4 pt-4 flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>₹{totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
